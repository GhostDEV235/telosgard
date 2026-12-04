//! Communities (docs/telosgard-communities.md, ADR 0010): each Partner's Community, its link, and
//! its numbers for the Owner to share with the Partner. Only the Owner creates, edits or pauses one
//! (`communities.manage`); Support sees the numbers (`communities.view`). Partners have no account.

use crate::api::{self, Me};
use leptos::prelude::*;
use leptos::task::spawn_local;
use serde::Deserialize;
use serde_json::json;
use telosgard_ui::controls::{PILL, PILL_GHOST};
use wasm_bindgen::JsCast;

const FIELD: &str = "mt-1.5 block min-h-11 w-full rounded-field border border-line bg-surface px-3 text-body text-text";
const AREA: &str = "mt-1.5 block w-full rounded-field border border-line bg-surface px-3 py-2 text-body text-text";

#[derive(Debug, Clone, PartialEq, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Community {
    pub code: String,
    pub partner_name: String,
    pub bio_en: String,
    pub bio_fr: String,
    pub has_photo: bool,
    pub status: String,
    pub created_at: f64,
    pub updated_at: f64,
    #[serde(default)]
    pub requests: u32,
    #[serde(default)]
    pub waiting: u32,
    #[serde(default)]
    pub learners: u32,
    #[serde(default)]
    pub active_this_week: u32,
    #[serde(default)]
    pub lessons_passed: u32,
    #[serde(default)]
    pub most_lessons_passed: u32,
}

fn link(code: &str) -> String {
    format!("{}/?ref={code}", window().location().origin().unwrap_or_default())
}

/// The text the Owner pastes to the Partner: counts only, never who anyone is.
fn report(c: &Community) -> String {
    format!(
        "{} on Telosgard, as of {}:\n- Invite requests: {} ({} waiting)\n- Learners who joined: {}\n- Active in the last 7 days: {}\n- Lessons passed in total: {}",
        c.partner_name,
        api::date(js_sys::Date::now()),
        c.requests,
        c.waiting,
        c.learners,
        c.active_this_week,
        c.lessons_passed,
    )
}

#[component]
pub fn Communities(me: Me) -> impl IntoView {
    let manage = me.can("communities.manage");
    let list = RwSignal::new(None::<Vec<Community>>);
    let err = RwSignal::new(None::<String>);
    let reload = move || {
        spawn_local(async move {
            let r = api::get("/api/admin/communities").await;
            match r.parse::<Vec<Community>>() {
                Some(v) if r.ok() => list.set(Some(v)),
                _ => err.set(Some(r.message())),
            }
        });
    };
    reload();
    let copied = RwSignal::new(None::<String>);
    let copy = move |text: String| {
        spawn_local(async move {
            if api::copy(&text).await {
                copied.set(Some(text));
            }
        });
    };

    view! {
        <header class="pt-4 pb-6">
            <p class="text-eyebrow text-eyebrow-ink">"People"</p>
            <h1 class="text-large">"Communities"</h1>
            <p class="mt-2 max-w-[62ch] text-callout text-text-muted">
                "A Partner's link shows their banner on the landing page and tags the Invite Requests sent through it. A Learner joins the Community of the request their invite answered, for good. Partners see nothing inside Telosgard: copy their numbers and send them yourself."
            </p>
        </header>
        {move || err.get().map(|e| view! { <p role="alert" class="mb-4 rounded-btn bg-bad-bg px-3 py-2 text-callout text-bad-ink">{e}</p> })}
        {manage.then(|| view! { <NewCommunity on_done=Callback::new(move |_| reload()) /> })}
        {move || match list.get() {
            None => view! { <p class="text-callout text-text-muted">"Loading…"</p> }.into_any(),
            Some(v) if v.is_empty() => view! { <p class="rounded-card bg-surface p-5 text-callout text-text-muted shadow-card">"No Communities yet."</p> }.into_any(),
            Some(v) => view! {
                <ul class="grid gap-4">
                    {v.into_iter().map(|c| view! { <li><Card c=c manage=manage copied=copied copy=Callback::new(copy) on_change=Callback::new(move |_| reload()) /></li> }).collect_view()}
                </ul>
            }.into_any(),
        }}
    }
}

#[component]
fn NewCommunity(on_done: Callback<()>) -> impl IntoView {
    let open = RwSignal::new(false);
    let code = RwSignal::new(String::new());
    let name = RwSignal::new(String::new());
    let bio_en = RwSignal::new(String::new());
    let bio_fr = RwSignal::new(String::new());
    let busy = RwSignal::new(false);
    let form_err = RwSignal::new(None::<String>);
    let submit = move |ev: leptos::ev::SubmitEvent| {
        ev.prevent_default();
        busy.set(true);
        form_err.set(None);
        spawn_local(async move {
            let body = json!({ "code": code.get_untracked(), "partnerName": name.get_untracked(), "bioEn": bio_en.get_untracked(), "bioFr": bio_fr.get_untracked() });
            let r = api::post("/api/admin/communities", body).await;
            busy.set(false);
            if r.ok() {
                for s in [code, name, bio_en, bio_fr] {
                    s.set(String::new());
                }
                open.set(false);
                on_done.run(());
            } else {
                form_err.set(Some(r.message()));
            }
        });
    };
    view! {
        <section class="mb-6 rounded-card bg-surface p-5 shadow-card" aria-labelledby="new-community-h">
            <div class="flex flex-wrap items-center justify-between gap-3">
                <h2 id="new-community-h" class="text-title2">"New Community"</h2>
                <button type="button" class=PILL_GHOST aria-expanded=move || open.get().to_string() on:click=move |_| open.update(|o| *o = !*o)>
                    {move || if open.get() { "Cancel" } else { "Add a Partner" }}
                </button>
            </div>
            <Show when=move || open.get()>
                <form class="mt-4 grid gap-3" on:submit=submit>
                    <label class="block text-callout font-semibold">
                        "Code"
                        <input type="text" required autocomplete="off" autocapitalize="none" spellcheck="false" maxlength="30" placeholder="goldwithmike" class=format!("{FIELD} lowercase") prop:value=code on:input=move |ev| code.set(event_target_value(&ev).to_lowercase()) />
                        <span class="mt-1 block text-footnote font-normal text-text-muted">"Permanent: Learners and requests point to it. 3–30 lowercase letters, digits or hyphens. The link will be telosgard.com/?ref=code."</span>
                    </label>
                    <label class="block text-callout font-semibold">
                        "Partner's name"
                        <input type="text" required maxlength="80" class=FIELD prop:value=name on:input=move |ev| name.set(event_target_value(&ev)) />
                    </label>
                    <BioFields en=bio_en fr=bio_fr />
                    <p class="text-footnote text-text-muted">"Only publish what the Partner agreed to in writing (the Partner agreement). You can add a photo after creating it."</p>
                    {move || form_err.get().map(|e| view! { <p role="alert" class="text-callout text-bad-ink">{e}</p> })}
                    <div><button type="submit" class=PILL disabled=move || busy.get()>"Create Community"</button></div>
                </form>
            </Show>
        </section>
    }
}

#[component]
fn BioFields(en: RwSignal<String>, fr: RwSignal<String>) -> impl IntoView {
    view! {
        <label class="block text-callout font-semibold">
            "Short bio, English"
            <textarea rows="2" maxlength="400" placeholder="Teaches gold price action to 20,000 followers on YouTube." class=AREA prop:value=en on:input=move |ev| en.set(event_target_value(&ev))></textarea>
        </label>
        <label class="block text-callout font-semibold">
            "Short bio, French"
            <textarea rows="2" maxlength="400" lang="fr" placeholder="Enseigne la price action sur l’or à 20 000 abonnés sur YouTube." class=AREA prop:value=fr on:input=move |ev| fr.set(event_target_value(&ev))></textarea>
            <span class="mt-1 block text-footnote font-normal text-text-muted">"Shown on the banner, two lines at most. If the French is empty, French visitors see the English."</span>
        </label>
    }
}

#[component]
fn Card(c: Community, manage: bool, copied: RwSignal<Option<String>>, copy: Callback<String>, on_change: Callback<()>) -> impl IntoView {
    let paused = c.status == "paused";
    let url = link(&c.code);
    let numbers = report(&c);
    let editing = RwSignal::new(false);
    let note = RwSignal::new(None::<(bool, String)>);
    let code = StoredValue::new(c.code.clone());
    let photo_src = c.has_photo.then(|| format!("/api/communities/{}/photo?v={}", c.code, c.updated_at));

    let set_status = move |status: &'static str| {
        spawn_local(async move {
            let r = api::call("PUT", &format!("/api/admin/communities/{}", code.get_value()), Some(json!({ "status": status }))).await;
            note.set(Some(if r.ok() { (true, if status == "paused" { "Paused. The banner is gone and new requests aren't tagged; its Learners keep it.".into() } else { "Active again.".into() }) } else { (false, r.message()) }));
            on_change.run(());
        });
    };
    let url_copy = url.clone();
    let url_is = url.clone();
    let numbers_copy = numbers.clone();
    let numbers_is = numbers.clone();

    view! {
        <article class="rounded-card bg-surface p-5 shadow-card">
            <div class="flex flex-wrap items-start justify-between gap-3">
                <div class="flex min-w-0 items-center gap-3">
                    {match photo_src.clone() {
                        Some(src) => view! { <img src=src alt="" class="size-12 shrink-0 rounded-full object-cover" /> }.into_any(),
                        None => view! { <span aria-hidden="true" class="grid size-12 shrink-0 place-items-center rounded-full bg-raised font-display text-title3">{c.partner_name.chars().next().unwrap_or('?').to_string()}</span> }.into_any(),
                    }}
                    <div class="min-w-0">
                        <h2 class="text-title3">{c.partner_name.clone()}</h2>
                        <p class="font-mono text-footnote text-text-muted">{c.code.clone()}</p>
                    </div>
                </div>
                <span class=if paused { "rounded-full bg-bad-bg px-2.5 py-1 text-footnote font-semibold text-bad-ink" } else { "rounded-full bg-ok-bg px-2.5 py-1 text-footnote font-semibold text-ok-ink" }>
                    {if paused { "Paused" } else { "Active" }}
                </span>
            </div>

            <dl class="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                <Stat label="Invite requests" value=c.requests.to_string() note=format!("{} waiting", c.waiting) />
                <Stat label="Learners" value=c.learners.to_string() note=format!("{} active this week", c.active_this_week) />
                <Stat label="Lessons passed" value=c.lessons_passed.to_string() note=format!("Most by one Learner: {}", c.most_lessons_passed) />
                <Stat label="Since" value=api::date(c.created_at) note=String::new() />
            </dl>

            <div class="mt-4 rounded-btn bg-raised p-3">
                <p class="text-footnote text-text-muted">"Partner link"</p>
                <p class="break-all font-mono text-callout select-all">{url.clone()}</p>
            </div>
            <div class="mt-3 flex flex-wrap gap-2">
                <button type="button" class=PILL_GHOST on:click=move |_| copy.run(url_copy.clone())>
                    {move || if copied.get().as_deref() == Some(url_is.as_str()) { "Copied" } else { "Copy link" }}
                </button>
                <button type="button" class=PILL_GHOST on:click=move |_| copy.run(numbers_copy.clone())>
                    {move || if copied.get().as_deref() == Some(numbers_is.as_str()) { "Copied" } else { "Copy numbers for the Partner" }}
                </button>
                {manage.then(|| view! {
                    <button type="button" class=PILL_GHOST aria-expanded=move || editing.get().to_string() on:click=move |_| editing.update(|e| *e = !*e)>
                        {move || if editing.get() { "Close" } else { "Edit" }}
                    </button>
                    {if paused {
                        view! { <button type="button" class=PILL_GHOST on:click=move |_| set_status("active")>"Resume"</button> }.into_any()
                    } else {
                        view! { <button type="button" class=PILL_GHOST on:click=move |_| set_status("paused")>"Pause"</button> }.into_any()
                    }}
                })}
            </div>
            {move || note.get().map(|(ok, t)| view! { <p role="status" class=if ok { "mt-3 text-callout text-ok-ink" } else { "mt-3 text-callout text-bad-ink" }>{t}</p> })}
            <Show when=move || editing.get()>
                <Edit c=c.clone() note=note on_change=on_change />
            </Show>
        </article>
    }
}

#[component]
fn Stat(label: &'static str, value: String, note: String) -> impl IntoView {
    view! {
        <div class="rounded-card bg-raised p-3">
            <dt class="text-footnote text-text-muted">{label}</dt>
            <dd class="tabular text-body font-semibold">{value}</dd>
            {(!note.is_empty()).then(|| view! { <dd class="text-footnote text-text-muted">{note}</dd> })}
        </div>
    }
}

#[component]
fn Edit(c: Community, note: RwSignal<Option<(bool, String)>>, on_change: Callback<()>) -> impl IntoView {
    let code = StoredValue::new(c.code.clone());
    let name = RwSignal::new(c.partner_name.clone());
    let bio_en = RwSignal::new(c.bio_en.clone());
    let bio_fr = RwSignal::new(c.bio_fr.clone());
    let busy = RwSignal::new(false);
    let save = move |ev: leptos::ev::SubmitEvent| {
        ev.prevent_default();
        busy.set(true);
        spawn_local(async move {
            let body = json!({ "partnerName": name.get_untracked(), "bioEn": bio_en.get_untracked(), "bioFr": bio_fr.get_untracked() });
            let r = api::call("PUT", &format!("/api/admin/communities/{}", code.get_value()), Some(body)).await;
            busy.set(false);
            note.set(Some(if r.ok() { (true, "Saved. The banner shows it straight away.".into()) } else { (false, r.message()) }));
            if r.ok() {
                on_change.run(());
            }
        });
    };
    let photo = move |remove: bool, file: Option<wasm_bindgen::JsValue>| {
        busy.set(true);
        spawn_local(async move {
            let path = format!("/api/admin/communities/{}/photo", code.get_value());
            let r = match file {
                Some(f) if !remove => api::upload(&path, f).await,
                _ => api::delete(&path).await,
            };
            busy.set(false);
            note.set(Some(if r.ok() { (true, if remove { "Photo removed.".into() } else { "Photo updated.".into() }) } else { (false, r.message()) }));
            on_change.run(());
        });
    };
    let on_file = move |ev: leptos::ev::Event| {
        let input: web_sys::HtmlInputElement = event_target(&ev);
        if let Some(f) = input.files().and_then(|l| l.get(0)) {
            photo(false, Some(f.unchecked_into()));
        }
    };
    view! {
        <form class="mt-4 grid gap-3 border-t border-line/40 pt-4" on:submit=save>
            <label class="block text-callout font-semibold">
                "Partner's name"
                <input type="text" required maxlength="80" class=FIELD prop:value=name on:input=move |ev| name.set(event_target_value(&ev)) />
            </label>
            <BioFields en=bio_en fr=bio_fr />
            <p class="text-footnote text-text-muted">"The code can't change. A Partner who wants a new name gets a new name here, same code."</p>
            <div><button type="submit" class=PILL disabled=move || busy.get()>"Save"</button></div>
            <div class="flex flex-wrap items-center gap-3">
                <label class=format!("{PILL_GHOST} cursor-pointer")>
                    {if c.has_photo { "Replace photo" } else { "Add photo" }}
                    <input type="file" accept="image/png,image/jpeg,image/webp" class="sr-only" on:change=on_file />
                </label>
                {c.has_photo.then(|| view! { <button type="button" class=PILL_GHOST on:click=move |_| photo(true, None)>"Remove photo"</button> })}
                <span class="text-footnote text-text-muted">"PNG, JPEG or WebP, up to 1 MB. Square works best."</span>
            </div>
        </form>
    }
}
