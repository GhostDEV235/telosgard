//! Enrollment (D1): Invite Requests from the landing page, shareable Invite Codes and single-use
//! Invite Links. Telosgard stays invite-only.

use crate::api;
use leptos::prelude::*;
use leptos::task::spawn_local;
use serde::Deserialize;
use serde_json::{json, Value};
use telosgard_ui::controls::{PILL, PILL_GHOST};

const FIELD: &str = "mt-1.5 block min-h-11 w-full rounded-field border border-line bg-surface px-3 text-body text-text";

#[derive(Debug, Clone, PartialEq, Deserialize)]
#[serde(rename_all = "camelCase")]
struct Link {
    id: String,
    created_at: f64,
    expires_at: f64,
    used_at: Option<f64>,
    used_by: Option<String>,
    created_by: Option<String>,
}

#[derive(Debug, Clone, PartialEq, Deserialize)]
#[serde(rename_all = "camelCase")]
struct Code {
    id: String,
    code: String,
    created_at: f64,
    expires_at: f64,
    max_uses: u32,
    uses: u32,
    revoked_at: Option<f64>,
}

#[derive(Debug, Clone, PartialEq, Deserialize)]
#[serde(rename_all = "camelCase")]
struct Request {
    id: String,
    email: String,
    level: String,
    news: bool,
    lang: String,
    #[serde(rename = "ref")]
    source: Option<String>,
    /// The Community the request came through (an active Community's code), if any (ADR 0010).
    #[serde(default)]
    community: Option<String>,
    created_at: f64,
    answered_at: Option<f64>,
}

fn level_label(l: &str) -> &'static str {
    match l {
        "demo" => "Some demo trading",
        "live" => "Trading live",
        _ => "New to trading",
    }
}

/// "12 waiting · 5 this week · New 7, Demo 4, Live 1 · from youtube 3, x 2".
fn summary(rs: &[Request]) -> String {
    let week = js_sys::Date::now() - 7.0 * 86_400_000.0;
    let waiting = rs.iter().filter(|r| r.answered_at.is_none()).count();
    let this_week = rs.iter().filter(|r| r.created_at >= week).count();
    let n = |l: &str| rs.iter().filter(|r| r.level == l).count();
    let mut refs: Vec<(String, usize)> = Vec::new();
    for r in rs {
        if let Some(s) = &r.source {
            match refs.iter_mut().find(|(k, _)| k == s) {
                Some(e) => e.1 += 1,
                None => refs.push((s.clone(), 1)),
            }
        }
    }
    refs.sort_by(|a, b| b.1.cmp(&a.1));
    let from = if refs.is_empty() { String::new() } else { format!(" · from {}", refs.iter().take(3).map(|(k, v)| format!("{k} {v}")).collect::<Vec<_>>().join(", ")) };
    format!("{waiting} waiting · {this_week} this week · New {}, Demo {}, Live {}{from}", n("new"), n("demo"), n("live"))
}

#[derive(Debug, Clone, PartialEq, Deserialize, Default)]
struct Data {
    links: Vec<Link>,
    codes: Vec<Code>,
}

fn origin() -> String {
    window().location().origin().unwrap_or_default()
}

#[component]
pub fn Enrollment() -> impl IntoView {
    let data = RwSignal::new(None::<Data>);
    let err = RwSignal::new(None::<String>);
    let reload = move || {
        spawn_local(async move {
            let r = api::get("/api/admin/enrollment").await;
            match r.parse::<Data>() {
                Some(d) if r.ok() => data.set(Some(d)),
                _ => err.set(Some(r.message())),
            }
        });
    };
    reload();

    // Invite Requests (landing page): answer one with an Invite Link, or delete.
    let requests = RwSignal::new(None::<Vec<Request>>);
    let reload_requests = move || {
        spawn_local(async move {
            let r = api::get("/api/admin/enrollment/requests").await;
            match r.parse::<Vec<Request>>() {
                Some(v) if r.ok() => requests.set(Some(v)),
                _ => err.set(Some(r.message())),
            }
        });
    };
    reload_requests();
    let selected = RwSignal::new(Vec::<String>::new());
    // Filter by Community: "" all, "-" none, otherwise a code.
    let filter = RwSignal::new(String::new());
    let answered = RwSignal::new(None::<(String, String)>); // (request id, link)
    let answer = move |id: String| {
        spawn_local(async move {
            let r = api::post(&format!("/api/admin/enrollment/requests/{id}/invite"), json!({})).await;
            match r.body.get("url").and_then(Value::as_str) {
                Some(u) if r.ok() => {
                    answered.set(Some((id, u.to_string())));
                    reload_requests();
                    reload();
                }
                _ => err.set(Some(r.message())),
            }
        });
    };
    let delete_selected = move |_| {
        let ids = selected.get_untracked();
        if ids.is_empty() {
            return;
        }
        spawn_local(async move {
            let r = api::call("DELETE", "/api/admin/enrollment/requests", Some(json!({ "ids": ids }))).await;
            if !r.ok() {
                err.set(Some(r.message()));
            }
            selected.set(Vec::new());
            reload_requests();
        });
    };

    // New Invite Code.
    let code = RwSignal::new(String::new());
    let uses = RwSignal::new("10".to_string());
    let days = RwSignal::new("14".to_string());
    let form_err = RwSignal::new(None::<String>);
    let busy = RwSignal::new(false);
    let create_code = move |ev: leptos::ev::SubmitEvent| {
        ev.prevent_default();
        busy.set(true);
        form_err.set(None);
        spawn_local(async move {
            let body = json!({ "code": code.get_untracked(), "maxUses": uses.get_untracked().trim().parse::<u32>().unwrap_or(0), "days": days.get_untracked().trim().parse::<u32>().unwrap_or(0) });
            let r = api::post("/api/admin/enrollment/codes", body).await;
            busy.set(false);
            if r.ok() {
                code.set(String::new());
                reload();
            } else {
                form_err.set(Some(r.message()));
            }
        });
    };
    let toggle_code = move |id: String, revoke: bool| {
        spawn_local(async move {
            let r = api::post(&format!("/api/admin/enrollment/codes/{id}/{}", if revoke { "revoke" } else { "restore" }), json!({})).await;
            if !r.ok() {
                err.set(Some(r.message()));
            }
            reload();
        });
    };

    // New Invite Link: shown once, since only its fingerprint is stored.
    let fresh = RwSignal::new(None::<String>);
    let copied = RwSignal::new(None::<String>);
    let create_link = move |_| {
        spawn_local(async move {
            let r = api::post("/api/admin/enrollment/links", json!({})).await;
            match r.body.get("url").and_then(Value::as_str) {
                Some(u) if r.ok() => {
                    fresh.set(Some(u.to_string()));
                    reload();
                }
                _ => err.set(Some(r.message())),
            }
        });
    };
    let copy = move |text: String| {
        spawn_local(async move {
            if api::copy(&text).await {
                copied.set(Some(text));
            }
        });
    };
    let delete_link = move |id: String| {
        spawn_local(async move {
            let _ = api::delete(&format!("/api/admin/enrollment/links/{id}")).await;
            reload();
        });
    };

    view! {
        <header class="pt-4 pb-6">
            <p class="text-eyebrow text-eyebrow-ink">"People"</p>
            <h1 class="text-large">"Enrollment"</h1>
            <p class="mt-2 max-w-[62ch] text-callout text-text-muted">"Telosgard is invite-only. A code lets a group join until it runs out or expires; a link lets one person join, once, within 7 days."</p>
        </header>
        {move || err.get().map(|e| view! { <p role="alert" class="mb-4 rounded-btn bg-bad-bg px-3 py-2 text-callout text-bad-ink">{e}</p> })}

        <section class="mb-6 rounded-card bg-surface p-5 shadow-card" aria-labelledby="requests-h">
            <div class="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h2 id="requests-h" class="text-title2">"Invite Requests"</h2>
                    <p class="mt-1 text-footnote text-text-muted">{move || requests.get().map(|v| summary(&v)).unwrap_or_default()}</p>
                </div>
                <button type="button" class=PILL_GHOST disabled=move || selected.get().is_empty() on:click=delete_selected>
                    {move || match selected.get().len() { 0 => "Delete selected".to_string(), n => format!("Delete {n} selected") }}
                </button>
            </div>
            <p class="mt-2 text-footnote text-text-muted">"From the landing page. Create invite makes a single-use Invite Link; send it to the person yourself. Answered requests are deleted after 12 months."</p>
            {move || {
                let mut codes: Vec<String> = requests.get().unwrap_or_default().into_iter().filter_map(|r| r.community).collect();
                codes.sort();
                codes.dedup();
                (!codes.is_empty()).then(|| view! {
                    <label class="mt-3 flex flex-wrap items-center gap-2 text-callout font-semibold">
                        "Community"
                        <select class="min-h-11 rounded-field border border-line bg-surface px-3 text-body font-normal text-text" on:change=move |ev| filter.set(event_target_value(&ev))>
                            <option value="" selected=move || filter.get().is_empty()>"All requests"</option>
                            <option value="-" selected=move || filter.get() == "-">"No Community"</option>
                            {codes.into_iter().map(|c| { let v = c.clone(); let v2 = c.clone(); view! { <option value=v selected=move || filter.get() == v2>{c}</option> } }).collect_view()}
                        </select>
                    </label>
                })
            }}
            {move || {
                let f = filter.get();
                let rs: Vec<Request> = requests.get().unwrap_or_default().into_iter().filter(|r| match f.as_str() {
                    "" => true,
                    "-" => r.community.is_none(),
                    c => r.community.as_deref() == Some(c),
                }).collect();
                if rs.is_empty() {
                    view! { <p class="mt-4 text-callout text-text-muted">"No requests yet."</p> }.into_any()
                } else {
                    view! {
                        <ul class="mt-4 divide-y divide-line/40">
                            {rs.into_iter().map(|r| {
                                let id = r.id.clone();
                                let id_sel = r.id.clone();
                                let id_chk = r.id.clone();
                                let id_link = r.id.clone();
                                let email = r.email.clone();
                                let from = match (&r.community, &r.source) {
                                    (Some(c), _) => format!(" · Community {c}"),
                                    (None, Some(s)) => format!(" · ref {s}"),
                                    _ => String::new(),
                                };
                                let meta = format!("{} · {} · {}{}{}", level_label(&r.level), if r.lang == "fr" { "French" } else { "English" }, api::date(r.created_at), from, if r.news { " · wants news" } else { "" });
                                let state = r.answered_at.map(|t| format!("Invited {}", api::date(t)));
                                view! {
                                    <li class="py-3">
                                        <div class="flex flex-wrap items-center justify-between gap-2">
                                            <label class="flex min-w-0 items-start gap-3">
                                                <input type="checkbox" class="mt-1 size-4 accent-fill"
                                                    prop:checked=move || selected.get().contains(&id_chk)
                                                    on:change=move |ev| { let on = event_target_checked(&ev); let id = id_sel.clone(); selected.update(|v| { v.retain(|x| *x != id); if on { v.push(id); } }); } />
                                                <span class="min-w-0">
                                                    <span class="block break-all text-callout font-semibold select-all">{email}</span>
                                                    <span class="block text-footnote text-text-muted">{meta}</span>
                                                </span>
                                            </label>
                                            {match state {
                                                Some(s) => view! { <span class="rounded-full bg-ok-bg px-2.5 py-1 text-footnote font-semibold text-ok-ink">{s}</span> }.into_any(),
                                                None => view! { <button type="button" class=PILL on:click=move |_| answer(id.clone())>"Create invite"</button> }.into_any(),
                                            }}
                                        </div>
                                        {move || answered.get().filter(|(rid, _)| *rid == id_link).map(|(_, u)| {
                                            let u2 = u.clone();
                                            view! {
                                                <div class="mt-3 rounded-btn bg-raised p-3" role="status">
                                                    <p class="text-callout font-semibold">"Invite link for this request. Copy it now: it can't be shown again."</p>
                                                    <p class="mt-1 break-all font-mono text-footnote select-all">{u}</p>
                                                    <button type="button" class=format!("{PILL} mt-2") on:click=move |_| copy(u2.clone())>
                                                        {move || if copied.get().is_some_and(|c| answered.get().is_some_and(|(_, a)| a == c)) { "Copied" } else { "Copy link" }}
                                                    </button>
                                                </div>
                                            }
                                        })}
                                    </li>
                                }
                            }).collect_view()}
                        </ul>
                    }.into_any()
                }
            }}
        </section>

        <section class="rounded-card bg-surface p-5 shadow-card" aria-labelledby="codes-h">
            <h2 id="codes-h" class="text-title2">"Invite Codes"</h2>
            <form class="mt-4 grid gap-3 sm:grid-cols-[minmax(0,1.4fr)_minmax(0,0.7fr)_minmax(0,0.7fr)_auto] sm:items-end" on:submit=create_code>
                <label class="block text-callout font-semibold">
                    "Code"
                    <input type="text" autocapitalize="characters" autocomplete="off" placeholder="Leave empty for one like GOLD-7KQ2" class=format!("{FIELD} uppercase placeholder:normal-case") prop:value=code on:input=move |ev| code.set(event_target_value(&ev)) />
                </label>
                <label class="block text-callout font-semibold">
                    "Uses"
                    <input type="number" min="1" max="500" required class=FIELD prop:value=uses on:input=move |ev| uses.set(event_target_value(&ev)) />
                </label>
                <label class="block text-callout font-semibold">
                    "Days"
                    <input type="number" min="1" max="90" required class=FIELD prop:value=days on:input=move |ev| days.set(event_target_value(&ev)) />
                </label>
                <button type="submit" class=PILL disabled=move || busy.get()>"Create code"</button>
            </form>
            {move || form_err.get().map(|e| view! { <p role="alert" class="mt-2 text-callout text-bad-ink">{e}</p> })}
            {move || {
                let codes = data.get().map(|d| d.codes).unwrap_or_default();
                if codes.is_empty() {
                    view! { <p class="mt-4 text-callout text-text-muted">"No codes yet."</p> }.into_any()
                } else {
                    let now = js_sys::Date::now();
                    view! {
                        <ul class="mt-4 divide-y divide-line/40">
                            {codes.into_iter().map(|c| {
                                let (status, tone) = if c.revoked_at.is_some() { ("Revoked", "bg-raised text-text") }
                                    else if c.expires_at <= now { ("Expired", "bg-raised text-text") }
                                    else if c.uses >= c.max_uses { ("Used up", "bg-warn-bg text-warn-ink") }
                                    else { ("Active", "bg-ok-bg text-ok-ink") };
                                let share = format!("{}{}#join-{}", origin(), crate::APP, c.code);
                                let share2 = share.clone();
                                let revoked = c.revoked_at.is_some();
                                let id = c.id.clone();
                                view! {
                                    <li class="grid gap-2 py-3 md:grid-cols-[minmax(0,1fr)_auto] md:items-center">
                                        <div class="min-w-0">
                                            <p class="flex flex-wrap items-center gap-2">
                                                <span class="font-mono text-headline">{c.code.clone()}</span>
                                                <span class=format!("rounded-full px-2 py-0.5 text-footnote font-semibold {tone}")>{status}</span>
                                            </p>
                                            <p class="tabular text-footnote text-text-muted">{format!("{} of {} used · expires {}", c.uses, c.max_uses, api::date(c.expires_at))}</p>
                                            <p class="break-all text-footnote text-text-muted">{share}</p>
                                        </div>
                                        <div class="flex flex-wrap gap-2">
                                            <button type="button" class=PILL_GHOST on:click=move |_| copy(share2.clone())>
                                                {let s = format!("{}{}#join-{}", origin(), crate::APP, c.code); move || if copied.get().as_deref() == Some(s.as_str()) { "Copied" } else { "Copy link" }}
                                            </button>
                                            <button type="button" class=PILL_GHOST on:click=move |_| toggle_code(id.clone(), !revoked)>{if revoked { "Restore" } else { "Revoke" }}</button>
                                        </div>
                                    </li>
                                }
                            }).collect_view()}
                        </ul>
                    }.into_any()
                }
            }}
        </section>

        <section class="mt-6 rounded-card bg-surface p-5 shadow-card" aria-labelledby="links-h">
            <div class="flex flex-wrap items-center justify-between gap-3">
                <h2 id="links-h" class="text-title2">"Invite Links"</h2>
                <button type="button" class=PILL_GHOST on:click=create_link>"Create invite link"</button>
            </div>
            {move || fresh.get().map(|u| {
                let u2 = u.clone();
                view! {
                    <div class="mt-4 rounded-btn bg-raised p-3" role="status">
                        <p class="text-callout font-semibold">"New link. Copy it now: it can't be shown again."</p>
                        <p class="mt-1 break-all font-mono text-footnote select-all">{u}</p>
                        <button type="button" class=format!("{PILL} mt-2") on:click=move |_| copy(u2.clone())>
                            {move || if copied.get().is_some_and(|c| fresh.get().as_deref() == Some(c.as_str())) { "Copied" } else { "Copy link" }}
                        </button>
                    </div>
                }
            })}
            {move || {
                let links = data.get().map(|d| d.links).unwrap_or_default();
                if links.is_empty() {
                    view! { <p class="mt-4 text-callout text-text-muted">"No links yet."</p> }.into_any()
                } else {
                    let now = js_sys::Date::now();
                    view! {
                        <ul class="mt-4 divide-y divide-line/40">
                            {links.into_iter().map(|l| {
                                let state = match (&l.used_at, &l.used_by) {
                                    (Some(t), Some(who)) => format!("Used by {who} on {}", api::date(*t)),
                                    (Some(t), None) => format!("Used on {}", api::date(*t)),
                                    _ if l.expires_at <= now => "Expired".into(),
                                    _ => format!("Unused · expires {}", api::date(l.expires_at)),
                                };
                                let unused = l.used_at.is_none();
                                let id = l.id.clone();
                                view! {
                                    <li class="flex flex-wrap items-center justify-between gap-2 py-3">
                                        <div class="min-w-0">
                                            <p class="text-callout">{state}</p>
                                            <p class="text-footnote text-text-muted">{format!("Created {}{}", api::date(l.created_at), l.created_by.as_ref().map(|c| format!(" by {c}")).unwrap_or_default())}</p>
                                        </div>
                                        {unused.then(|| view! { <button type="button" class=PILL_GHOST on:click=move |_| delete_link(id.clone())>"Delete"</button> })}
                                    </li>
                                }
                            }).collect_view()}
                        </ul>
                    }.into_any()
                }
            }}
        </section>
    }
}
