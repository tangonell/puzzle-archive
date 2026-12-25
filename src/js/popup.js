const STORAGE_KEY = "wordleDate";
const INITIATOR_DOMAIN = "nytimes.com";
const GAMES = "(?:wordle/v2|connections/v2)"

const ui = {
    current: document.getElementById("wordleDate"),
    input: document.getElementById("dateInput"),
    update: document.getElementById("updateButton"),
    prev: document.getElementById("previousButton"),
    next: document.getElementById("nextButton")
}

const MIN_DATE = parseDate(ui.input.min);
const MAX_DATE = parseDate(ui.input.max);

function parseDate(date) {
    try {
        return Temporal.PlainDate.from(date);
    } catch {
        return null;
    }
}

function clampDate(date, min, max) {
    if (!date) {
        return null;
    }
    if (min && Temporal.PlainDate.compare(date, min) < 0) {
        return min;
    }
    if (max && Temporal.PlainDate.compare(date, max) > 0) {
        return max;
    }
    return date;
}

function buildRules(dateString) {
    return dateString ? [
        {
            id: 1,
            priority: 1,
            action: {
                type: "redirect",
                redirect: { regexSubstitution: `\\1${dateString}\\2` }
            },
            condition: {
                regexFilter: `^(https://www\\.nytimes\\.com/svc/${GAMES}/)[0-9]{4}-[0-9]{2}-[0-9]{2}(\\.json)$`,
                initiatorDomains: [INITIATOR_DOMAIN],
            }
        },
        {
            id: 2,
            priority: 2,
            action: { type: "allow" },
            condition: {
                regexFilter: `^https://www\\.nytimes\\.com/svc/${GAMES}/${dateString}\\.json$`,
                initiatorDomains: [INITIATOR_DOMAIN],
            }
        }
    ] : [];
}

async function reloadTab() {
    const [tab] = await browser.tabs.query({ active: true, currentWindow: true });
    if (tab && tab.url) {
        await browser.tabs.reload(tab.id);
    }
}

function updateArrows() {
    const date = parseDate(ui.input.value);
    ui.prev.disabled = !date || !MIN_DATE || Temporal.PlainDate.compare(date, MIN_DATE) <= 0;
    ui.next.disabled = !date || !MAX_DATE || Temporal.PlainDate.compare(date, MAX_DATE) >= 0;
}

async function updateRedirect() {
    const date = parseDate(ui.input.value);
    const dateString = date ? date.toString() : "";

    ui.update.disabled = true;
    ui.prev.disabled = true;
    ui.next.disabled = true;

    try {
        await browser.declarativeNetRequest.updateDynamicRules({
            removeRuleIds: [1, 2],
            addRules: buildRules(dateString)
        });
        await browser.storage.local.set({ [STORAGE_KEY]: dateString });
        ui.current.value = dateString;

        await reloadTab();
    } finally {
        ui.update.disabled = false;
        updateArrows();
    }
}

async function shiftSelectedDate(days) {
    const current = parseDate(ui.input.value);
    if (!current) {
        return;
    }
    ui.input.value = clampDate(current.add({ days }), MIN_DATE, MAX_DATE).toString();
    await updateRedirect();
}

async function loadDate() {
    const { [STORAGE_KEY]: wordleDate = "" } = await browser.storage.local.get(STORAGE_KEY);
    ui.current.value = wordleDate;
    ui.input.value = wordleDate;
    updateArrows();
}

document.addEventListener("DOMContentLoaded", loadDate);
ui.update.addEventListener("click", updateRedirect);
ui.prev.addEventListener("click", () => shiftSelectedDate(-1));
ui.next.addEventListener("click", () => shiftSelectedDate(1));
ui.input.addEventListener("input", updateArrows);