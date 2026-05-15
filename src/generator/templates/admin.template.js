const { fileText } = require("../utils/project");

function generatedAdminHtml() {
  return fileText(function () {/*
<!doctype html>
<html lang="es">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Admin</title>
    <link href="https://fonts.googleapis.com/css2?family=Lexend:wght@100..900&amp;display=swap" rel="stylesheet" />

    <style>
      :root {
        --bg: #0b0d10;
        --panel: #111418;
        --panel-2: #151922;
        --line: #252a33;
        --line-2: #303642;
        --text: #e5e7eb;
        --muted: #8b949e;
        --soft: #c9d1d9;
        --accent: #ff8a1f;
        --accent-2: #ffb05c;
        --accent-border: rgba(255, 146, 43, .42);
        --accent-border-soft: rgba(255, 146, 43, .28);
        --danger: #ef4444;
        --success: #22c55e;
        --warning: #eab308;
        --radius: 14px;
        --shadow: 0 18px 45px rgba(0, 0, 0, .32);
      }

      * {
        box-sizing: border-box;
      }

      body {
        margin: 0;
        font-family: "Lexend", ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        background:
          radial-gradient(circle at top left, rgba(255, 124, 0, .44), transparent 34%),
          radial-gradient(circle at top right, rgba(255, 255, 255, .24), transparent 30%),
          radial-gradient(circle at bottom center, rgba(255, 94, 0, .30), transparent 40%),
          linear-gradient(135deg, #140700 0%, #2a1100 28%, #ff5e00 72%, #fff5ec 100%),
          var(--bg);
        color: var(--text);
      }

      header {
        position: sticky;
        top: 0;
        z-index: 10;
        background: rgba(20, 7, 0, .66);
        backdrop-filter: blur(18px);
        border-bottom: 1px solid var(--accent-border-soft);
        padding: 16px 28px;
        display: flex;
        align-items: center;
        justify-content: space-between;
      }

      header strong {
        letter-spacing: -.04em;
        font-size: 18px;
        color: var(--accent);
      }

      main {
        max-width: 1440px;
        margin: 28px auto;
        padding: 0 18px 40px;
      }

      .card {
        background: linear-gradient(180deg, rgba(21, 25, 34, .98), rgba(17, 20, 24, .98));
        border: 1px solid var(--accent-border-soft);
        border-radius: var(--radius);
        padding: 22px;
        margin-bottom: 18px;
        box-shadow: var(--shadow);
      }

      h1, h2, h3 {
        margin-top: 0;
        letter-spacing: -.04em;
      }

      h1 {
        font-size: 28px;
      }

      h2 {
        font-size: 20px;
        color: #fff4e8;
      }

      h3 {
        font-size: 16px;
        color: var(--soft);
      }

      p {
        color: var(--muted);
      }

      label {
        display: block;
        font-size: 11px;
        font-weight: 700;
        margin-top: 12px;
        color: var(--muted);
        text-transform: uppercase;
        letter-spacing: .06em;
      }

      input, select, textarea, button {
        width: 100%;
        margin-top: 6px;
        padding: 11px 12px;
        border: 1px solid var(--line-2);
        border-radius: 10px;
        font-size: 14px;
        background: #0d1117;
        color: var(--text);
      }

      input:focus, select:focus, textarea:focus {
        outline: none;
        border-color: var(--accent);
        box-shadow: 0 0 0 3px rgba(255, 138, 31, .18);
      }

      input::placeholder,
      textarea::placeholder {
        color: rgba(255, 168, 92, .86);
      }

      textarea {
        min-height: 76px;
        resize: vertical;
      }

      button {
        background: linear-gradient(180deg, #ffb05c, #ff8a1f);
        color: #160900;
        cursor: pointer;
        border: 1px solid rgba(255, 196, 133, .55);
        font-weight: 700;
      }

      button:hover {
        border-color: #ffd1a3;
        filter: brightness(1.08);
      }

      button.secondary {
        background: rgba(255, 138, 31, .10);
        color: #ffd8b0;
        border-color: rgba(255, 138, 31, .28);
      }

      button.danger {
        background: rgba(239, 68, 68, .14);
        color: #fecaca;
        border-color: rgba(239, 68, 68, .38);
      }

      button.action {
        background: rgba(34, 197, 94, .13);
        color: #bbf7d0;
        border-color: rgba(34, 197, 94, .38);
      }

      button.light {
        background: rgba(255, 138, 31, .12);
        color: #ffe0bf;
        border-color: rgba(255, 138, 31, .22);
      }

      button.inline {
        width: auto;
        padding: 8px 10px;
        margin: 0 4px 0 0;
      }

      button:disabled {
        opacity: .45;
        cursor: not-allowed;
      }

      .grid {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 12px;
      }

      .form-grid {
        display: grid;
        grid-template-columns: repeat(5, minmax(0, 1fr));
        gap: 12px;
        align-items: end;
      }

      .module-grid {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 12px;
        align-items: end;
      }

      .stat {
        background: #0d1117;
        border: 1px solid var(--accent-border);
        border-radius: 14px;
        padding: 16px;
        box-shadow:
          inset 0 0 0 1px rgba(255, 236, 214, .04),
          0 0 0 1px rgba(255, 102, 0, .05);
      }

      .stat span {
        color: var(--muted);
        font-size: 12px;
      }

      .stat strong {
        display: block;
        font-size: 28px;
        color: var(--text);
        margin-top: 6px;
      }

      .table-wrap {
        overflow-x: auto;
        border: 1px solid var(--accent-border);
        border-radius: 14px;
        margin-top: 18px;
        background: #0d1117;
      }

      table {
        width: 100%;
        border-collapse: collapse;
        min-width: 960px;
      }

      th, td {
        padding: 12px;
        border-bottom: 1px solid var(--line);
        text-align: left;
        font-size: 13px;
        vertical-align: top;
        color: var(--soft);
      }

      th {
        background: rgba(255, 138, 31, .08);
        color: #ffcf9c;
        font-size: 11px;
        text-transform: uppercase;
        letter-spacing: .06em;
      }

      tr:hover td {
        background: rgba(255, 255, 255, .025);
      }

      .hidden {
        display: none;
      }

      .message {
        margin-top: 12px;
        padding: 10px;
        border-radius: 10px;
        background: rgba(255, 138, 31, .10);
        border: 1px solid rgba(255, 138, 31, .24);
        color: var(--text);
        white-space: pre-wrap;
      }

      .tabs {
        display: grid;
        gap: 8px;
        margin-bottom: 14px;
      }

      .tab-section {
        display: grid;
        grid-template-columns: 92px minmax(0, 1fr);
        gap: 10px;
        align-items: start;
      }

      .tab-section-label {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        min-height: 36px;
        padding: 0 10px;
        border-radius: 10px;
        border: 1px solid rgba(255, 138, 31, .18);
        background: rgba(255, 138, 31, .08);
        color: #ffd7b0;
        font-size: 11px;
        font-weight: 700;
        letter-spacing: .06em;
        text-transform: uppercase;
      }

      .tab-section-buttons {
        display: flex;
        flex-wrap: nowrap;
        gap: 6px;
        overflow-x: auto;
        overflow-y: hidden;
        padding-bottom: 2px;
        scrollbar-width: thin;
      }

      .tab-section-buttons::-webkit-scrollbar {
        height: 6px;
      }

      .tab-section-buttons::-webkit-scrollbar-thumb {
        background: rgba(255, 138, 31, .22);
        border-radius: 999px;
      }

      .tabs button {
        width: auto;
        flex: 0 0 auto;
        margin: 0;
        background: rgba(255, 138, 31, .08);
        color: #ffcf9c;
        border-color: rgba(255, 138, 31, .18);
        border-radius: 999px;
        padding: 7px 10px;
        font-size: 11px;
        line-height: 1.15;
        white-space: nowrap;
      }

      .tabs button.active {
        background: var(--accent);
        color: #160900;
        border-color: var(--accent);
      }

      .crud-shell {
        display: grid;
        grid-template-columns: minmax(340px, 420px) minmax(0, 1fr);
        gap: 16px;
        align-items: start;
      }

      .crud-column {
        min-width: 0;
      }

      .subcard {
        background: linear-gradient(180deg, rgba(13, 17, 23, .96), rgba(11, 14, 20, .98));
        border: 1px solid rgba(255, 138, 31, .16);
        border-radius: 16px;
        padding: 16px;
        box-shadow: inset 0 0 0 1px rgba(255, 255, 255, .02);
      }

      .subcard + .subcard {
        margin-top: 14px;
      }

      .subcard h4 {
        margin: 0 0 4px;
        font-size: 15px;
        color: #fff0dc;
      }

      .subcard-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        margin-bottom: 14px;
      }

      .subcard-head p {
        margin: 0;
        font-size: 12px;
      }

      .form-section {
        border-top: 1px solid rgba(255, 138, 31, .12);
        padding-top: 12px;
        margin-top: 12px;
      }

      .form-section:first-of-type {
        border-top: 0;
        padding-top: 0;
        margin-top: 0;
      }

      .form-section-title {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        margin-bottom: 8px;
      }

      .form-section-title strong {
        color: #ffe2bf;
        font-size: 12px;
        letter-spacing: .06em;
        text-transform: uppercase;
      }

      .compact-grid {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 12px;
        align-items: start;
      }

      .field-card {
        min-width: 0;
      }

      .field-card.full {
        grid-column: 1 / -1;
      }

      .field-card input[readonly],
      .field-card textarea[readonly] {
        background: rgba(255, 138, 31, .06);
        border-color: rgba(255, 138, 31, .16);
        color: #ffdcb8;
      }

      .readonly-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 10px;
      }

      .readonly-card {
        padding: 10px 12px;
        border-radius: 12px;
        border: 1px solid rgba(255, 138, 31, .14);
        background: rgba(255, 138, 31, .05);
      }

      .readonly-card span {
        display: block;
        font-size: 11px;
        color: var(--muted);
        text-transform: uppercase;
        letter-spacing: .05em;
      }

      .readonly-card strong {
        display: block;
        margin-top: 5px;
        color: #ffe7ca;
        font-size: 13px;
      }

      .switch-field {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        margin-top: 6px;
        min-height: 46px;
        padding: 10px 12px;
        border-radius: 12px;
        border: 1px solid var(--line-2);
        background: #0d1117;
      }

      .switch-label {
        font-size: 13px;
        color: #ffe3c1;
      }

      .switch {
        position: relative;
        width: 48px;
        height: 28px;
        flex: 0 0 auto;
      }

      .switch input {
        position: absolute;
        inset: 0;
        opacity: 0;
        width: 100%;
        height: 100%;
        margin: 0;
      }

      .switch-track {
        position: absolute;
        inset: 0;
        border-radius: 999px;
        background: rgba(255, 255, 255, .10);
        border: 1px solid rgba(255, 138, 31, .16);
        transition: background .22s ease, border-color .22s ease;
      }

      .switch-track::after {
        content: "";
        position: absolute;
        top: 3px;
        left: 3px;
        width: 20px;
        height: 20px;
        border-radius: 999px;
        background: #fff6ec;
        transition: transform .22s ease;
      }

      .switch input:checked + .switch-track {
        background: rgba(255, 138, 31, .38);
        border-color: rgba(255, 138, 31, .42);
      }

      .switch input:checked + .switch-track::after {
        transform: translateX(20px);
      }

      .form-actions {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        margin-top: 14px;
      }

      .form-actions button {
        width: auto;
      }

      .toolbar {
        display: grid;
        grid-template-columns: minmax(0, 1.4fr) repeat(2, minmax(140px, .5fr)) auto;
        gap: 10px;
        align-items: end;
        margin-bottom: 12px;
      }

      .toolbar .field-card label {
        margin-top: 0;
      }

      .list-meta {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        margin-bottom: 10px;
      }

      .table-wrap.compact {
        margin-top: 0;
      }

      .drawer-backdrop {
        position: fixed;
        inset: 0;
        background: rgba(0, 0, 0, .58);
        backdrop-filter: blur(4px);
        opacity: 0;
        pointer-events: none;
        transition: opacity .2s ease;
        z-index: 40;
      }

      .drawer-backdrop.open {
        opacity: 1;
        pointer-events: auto;
      }

      .drawer-panel {
        position: fixed;
        top: 0;
        right: 0;
        width: min(480px, 100vw);
        height: 100vh;
        padding: 24px 18px 18px;
        background: linear-gradient(180deg, rgba(21, 25, 34, .99), rgba(9, 12, 17, 1));
        border-left: 1px solid rgba(255, 138, 31, .18);
        box-shadow: var(--shadow);
        transform: translateX(100%);
        transition: transform .26s ease;
        overflow-y: auto;
      }

      .drawer-backdrop.open .drawer-panel {
        transform: translateX(0);
      }

      .drawer-head {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 12px;
        margin-bottom: 16px;
      }

      .drawer-head p {
        margin: 4px 0 0;
      }

      .drawer-grid {
        display: grid;
        grid-template-columns: 1fr;
        gap: 10px;
      }

      .drawer-item {
        padding: 10px 12px;
        border-radius: 12px;
        border: 1px solid rgba(255, 138, 31, .12);
        background: rgba(255, 255, 255, .03);
      }

      .drawer-item span {
        display: block;
        margin-bottom: 4px;
        font-size: 11px;
        color: var(--muted);
        text-transform: uppercase;
        letter-spacing: .05em;
      }

      .drawer-item strong,
      .drawer-item pre {
        display: block;
        margin: 0;
        color: #ffe8cf;
        font-size: 13px;
        white-space: pre-wrap;
        word-break: break-word;
      }

      .advanced-toggle {
        width: auto;
        padding: 8px 12px;
      }

      .selector-hint {
        margin: 0 0 10px;
        color: var(--muted);
        font-size: 12px;
      }

      .relation-summary-pill {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        padding: 7px 10px;
        border-radius: 999px;
        border: 1px solid rgba(255, 138, 31, .18);
        background: rgba(255, 138, 31, .06);
        color: #ffe0bf;
        font-size: 12px;
      }

      .collapsible-body {
        overflow: hidden;
        max-height: 0;
        opacity: 0;
        transform: translateY(-6px);
        transition: max-height .24s ease, opacity .18s ease, transform .22s ease, margin .22s ease;
        margin-top: 0;
      }

      .collapsible-body.open {
        max-height: 420px;
        opacity: 1;
        transform: translateY(0);
        margin-top: 10px;
      }

      .actions {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
      }

      .muted {
        color: var(--muted);
        font-size: 12px;
      }

      .mono {
        font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      }

      .compact-json {
        display: none;
        margin-top: 8px;
        max-width: 420px;
        white-space: pre-wrap;
        background: #05070a;
        color: #ffe8cf;
        padding: 10px;
        border-radius: 10px;
        border: 1px solid var(--accent-border);
      }

      .compact-json.open {
        display: block;
      }

      .pagination {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 10px;
        margin: 12px 0;
      }

      .pagination button {
        width: auto;
      }

      .history-box {
        background: #0d1117;
        border: 1px solid var(--accent-border);
        border-radius: 14px;
        padding: 14px;
        margin-top: 14px;
      }

      .module-title-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        margin-bottom: 10px;
      }

      .module-title-actions {
        display: flex;
        align-items: center;
        gap: 10px;
      }

      .domain-badge {
        display: inline-flex;
        align-items: center;
        padding: 6px 10px;
        border-radius: 999px;
        border: 1px solid var(--accent-border-soft);
        background: rgba(255, 138, 31, .09);
        color: #ffd4aa;
        font-size: 11px;
        letter-spacing: .06em;
        text-transform: uppercase;
      }

      .info-anchor {
        position: relative;
      }

      .info-trigger {
        width: 34px;
        height: 34px;
        min-width: 34px;
        padding: 0;
        border-radius: 999px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        font-size: 15px;
        font-weight: 800;
        background: rgba(255, 138, 31, .12);
        color: #ffe1c2;
        border: 1px solid rgba(255, 138, 31, .28);
      }

      .info-trigger:hover {
        transform: translateY(-1px);
      }

      .hover-tip {
        pointer-events: none;
        position: absolute;
        right: 0;
        top: calc(100% + 10px);
        width: 280px;
        padding: 10px 12px;
        border-radius: 12px;
        background: rgba(8, 10, 13, .98);
        border: 1px solid var(--accent-border);
        color: #ffe4c3;
        font-size: 12px;
        line-height: 1.45;
        opacity: 0;
        transform: translateY(-8px);
        transition: opacity .2s ease, transform .24s ease;
        box-shadow: var(--shadow);
      }

      .info-anchor:hover .hover-tip,
      .info-anchor:focus-within .hover-tip {
        opacity: 1;
        transform: translateY(0);
      }

      .field-label-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
      }

      .help-anchor {
        position: relative;
        display: inline-flex;
        align-items: center;
        gap: 6px;
      }

      .help-trigger {
        width: 18px;
        height: 18px;
        min-width: 18px;
        padding: 0;
        margin: 0;
        border-radius: 999px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        background: rgba(255, 138, 31, .08);
        color: #ffd8b2;
        border: 1px solid rgba(255, 138, 31, .18);
        font-size: 11px;
        font-weight: 700;
      }

      .help-trigger:hover,
      .help-trigger:focus-visible {
        outline: none;
        border-color: rgba(255, 138, 31, .34);
        background: rgba(255, 138, 31, .14);
      }

      .field-tooltip {
        position: absolute;
        right: 0;
        top: calc(100% + 8px);
        width: min(280px, calc(100vw - 48px));
        padding: 10px 12px;
        border-radius: 12px;
        background: rgba(8, 10, 13, .98);
        border: 1px solid var(--accent-border);
        color: #ffe7cc;
        font-size: 12px;
        line-height: 1.45;
        box-shadow: var(--shadow);
        opacity: 0;
        pointer-events: none;
        transform: translateY(-6px);
        transition: opacity .18s ease, transform .22s ease;
        z-index: 12;
      }

      .field-tooltip strong,
      .field-tooltip span {
        display: block;
      }

      .field-tooltip strong {
        margin-bottom: 5px;
        color: #fff0db;
      }

      .field-tooltip span + span {
        margin-top: 4px;
      }

      .field-tooltip .required-copy {
        color: #ffcf9d;
      }

      .help-anchor:hover .field-tooltip,
      .help-anchor:focus-within .field-tooltip,
      .help-anchor.open .field-tooltip {
        opacity: 1;
        pointer-events: auto;
        transform: translateY(0);
      }

      .module-guide {
        overflow: hidden;
        max-height: 0;
        opacity: 0;
        transform: translateY(-8px);
        transition: max-height .34s ease, opacity .24s ease, transform .28s ease, margin .28s ease, padding .28s ease;
        margin: 0;
        padding: 0 16px;
        border-radius: 14px;
        border: 1px solid transparent;
        background: rgba(255, 138, 31, .06);
      }

      .module-guide.open {
        max-height: 560px;
        opacity: 1;
        transform: translateY(0);
        margin: 0 0 16px;
        padding: 16px;
        border-color: var(--accent-border-soft);
      }

      .guide-copy {
        margin: 0 0 12px;
        color: #f2dfc8;
      }

      .guide-relations {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        margin-bottom: 14px;
      }

      .guide-relation-chip {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        padding: 8px 10px;
        border-radius: 999px;
        border: 1px solid rgba(255, 138, 31, .22);
        background: rgba(255, 255, 255, .03);
        color: #ffe1be;
        font-size: 12px;
      }

      .guide-flow {
        display: flex;
        align-items: center;
        gap: 10px;
        overflow-x: auto;
        padding-bottom: 4px;
      }

      .guide-card {
        min-width: 170px;
        padding: 12px;
        border-radius: 14px;
        border: 1px solid rgba(255, 138, 31, .20);
        background: linear-gradient(180deg, rgba(255, 255, 255, .04), rgba(255, 138, 31, .04));
        box-shadow: inset 0 0 0 1px rgba(255, 255, 255, .03);
        animation: guideCardIn .28s ease both;
      }

      .guide-card strong {
        display: block;
        font-size: 13px;
        color: #fff1de;
        margin-bottom: 4px;
      }

      .guide-card span {
        display: block;
        font-size: 12px;
        color: var(--muted);
      }

      .guide-arrow {
        flex: 0 0 auto;
        color: var(--accent-2);
        font-size: 20px;
        animation: guideArrowPulse 1.2s ease-in-out infinite;
      }

      .field-helper {
        margin-top: 8px;
        padding: 8px 10px;
        border-radius: 10px;
        border: 1px dashed rgba(255, 138, 31, .22);
        background: rgba(255, 138, 31, .05);
      }

      .field-helper label {
        margin: 0;
        display: flex;
        align-items: center;
        gap: 8px;
        text-transform: none;
        letter-spacing: 0;
        font-size: 12px;
        color: #ffd9b4;
      }

      .field-helper input[type="checkbox"] {
        width: auto;
        margin: 0;
        accent-color: var(--accent);
      }

      .field-helper small {
        display: block;
        margin-top: 6px;
        color: var(--muted);
        font-size: 11px;
      }

      .soft-readonly {
        opacity: .82;
        border-color: rgba(255, 138, 31, .16);
      }

      @keyframes guideCardIn {
        from {
          opacity: 0;
          transform: translateY(10px) scale(.98);
        }

        to {
          opacity: 1;
          transform: translateY(0) scale(1);
        }
      }

      @keyframes guideArrowPulse {
        0%, 100% {
          opacity: .45;
          transform: translateX(0);
        }

        50% {
          opacity: 1;
          transform: translateX(4px);
        }
      }

      @media (max-width: 1180px) {
        .crud-shell {
          grid-template-columns: 1fr;
        }

        .compact-grid,
        .module-grid {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }

        .toolbar {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
      }

      @media (max-width: 900px) {
        .grid, .form-grid {
          grid-template-columns: 1fr;
        }

        table {
          min-width: 860px;
        }
      }

      @media (max-width: 760px) {
        .tab-section,
        .compact-grid,
        .module-grid,
        .toolbar,
        .readonly-grid {
          grid-template-columns: 1fr;
        }
      }
    </style>
  </head>

  <body>
    <header>
      <div><strong>Panel Administrativo</strong></div>
      <button id="logoutButton" class="secondary inline hidden">Cerrar sesion</button>
    </header>

    <main>
      <section id="loginView" class="card">
        <h1>Login administrador</h1>

        <form id="loginForm">
          <label>Email</label>
          <input id="loginEmail" type="email" value="admin@admin.com" required />

          <label>Contrasena</label>
          <input id="loginPassword" type="password" value="admin1234" required />

          <button type="submit">Entrar</button>
        </form>

        <div id="loginMessage" class="message hidden"></div>
      </section>

      <section id="adminView" class="hidden">
        <section class="card">
          <h1>Resumen</h1>
          <p id="currentAdmin"></p>
          <div id="stats" class="grid"></div>
        </section>

        <section id="usersSection" class="card">
          <h2>Usuarios</h2>

          <form id="userForm" class="form-grid">
            <input id="editingUserId" type="hidden" />

            <div>
              <label>Nombre</label>
              <input id="userName" required />
            </div>

            <div>
              <label>Email</label>
              <input id="userEmail" type="email" required />
            </div>

            <div>
              <label>Contrasena</label>
              <input id="userPassword" type="password" />
            </div>

            <div>
              <label>Rol</label>
              <select id="userRole">
                <option value="user">Usuario</option>
                <option value="admin">Administrador</option>
              </select>
            </div>

            <div>
              <label>Estado</label>
              <select id="userStatus">
                <option value="activo">activo</option>
                <option value="inactivo">inactivo</option>
              </select>
            </div>

            <div class="actions">
              <button id="userSubmitButton" type="submit">Crear usuario</button>
              <button id="cancelUserEditButton" type="button" class="secondary hidden">Cancelar edicion</button>
            </div>
          </form>

          <div id="userMessage" class="message hidden"></div>

          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Nombre</th>
                  <th>Email</th>
                  <th>Rol</th>
                  <th>Estado</th>
                  <th>Creado</th>
                  <th>Actualizado</th>
                  <th>Acciones</th>
                </tr>
              </thead>

              <tbody id="usersTable"></tbody>
            </table>
          </div>
        </section>

        <section class="card">
          <h2>Modulos del sistema</h2>
          <div id="moduleTabs" class="tabs"></div>
          <div id="moduleContent"></div>
        </section>
      </section>
    </main>

    <script src="/modules.config.js"></script>
    <script src="/admin.js"></script>
  </body>
</html>
*/});
}

function generatedAdminJs() {
  return fileText(function () {/*
const loginView = document.getElementById("loginView");
const adminView = document.getElementById("adminView");
const logoutButton = document.getElementById("logoutButton");
const loginForm = document.getElementById("loginForm");
const usersSection = document.getElementById("usersSection");
const userForm = document.getElementById("userForm");
const editingUserId = document.getElementById("editingUserId");
const cancelUserEditButton = document.getElementById("cancelUserEditButton");
const userSubmitButton = document.getElementById("userSubmitButton");
const loginMessage = document.getElementById("loginMessage");
const userMessage = document.getElementById("userMessage");
const usersTable = document.getElementById("usersTable");
const stats = document.getElementById("stats");
const currentAdmin = document.getElementById("currentAdmin");
const moduleTabs = document.getElementById("moduleTabs");
const moduleContent = document.getElementById("moduleContent");

const CRUD_MODULES = window.APP_CRUD_MODULES || [];
const INCLUDE_USERS_CRUD = window.APP_INCLUDE_USERS_CRUD !== false;

const VALUE_LABELS = {
  admin: "Administrador",
  user: "Usuario",
  activo: "Activo",
  inactivo: "Inactivo",
  pendiente: "Pendiente",
  enviado: "Enviado",
  fallido: "Fallido",
  archivado: "Archivado",
  confirmada: "Confirmada",
  completada: "Completada",
  cancelada: "Cancelada",
  pagado: "Pagado",
  reembolsado: "Reembolsado",
  borrador: "Borrador",
  emitida: "Emitida",
  anulada: "Anulada",
  enviada: "Enviada",
  aceptada: "Aceptada",
  convertida: "Convertida",
  expirada: "Expirada",
  abierto: "Abierto",
  convertido: "Convertido",
  abandonado: "Abandonado",
  product: "Producto",
  service: "Servicio",
  expense: "Gasto",
  both: "Producto y servicio",
  manual: "Manual",
  web: "Web",
  referido: "Referido",
  campana: "Campana",
  otro: "Otro",
  transferencia: "Transferencia",
  efectivo: "Efectivo",
  tarjeta: "Tarjeta",
  pasarela: "Pasarela",
  email: "Email",
  whatsapp: "WhatsApp",
  phone: "Telefono",
  internal_note: "Nota interna",
  boleta: "Boleta",
  factura: "Factura",
  nota_credito: "Nota de credito",
  factura_compra: "Factura de compra",
  boleta_consumo: "Boleta de consumo",
  compra_informal: "Compra informal",
  entrada: "Entrada",
  salida: "Salida",
  ajuste: "Ajuste",
  devolucion: "Devolucion",
  unidad: "Unidad",
  kg: "Kg",
  hora: "Hora",
  servicio: "Servicio",
  baja: "Baja",
  normal: "Normal",
  alta: "Alta",
  realizada: "Realizada",
  archivo: "Archivo",
  contrato: "Contrato",
  comprobante: "Comprobante",
  factura: "Factura",
  boleta: "Boleta",
  true: "Si",
  false: "No",
  CLP: "Peso chileno (CLP)",
  USD: "Dolar (USD)",
  EUR: "Euro (EUR)"
};

const DOMAIN_LABELS = {
  core: "Base del sistema",
  commercial: "Comercial",
  ecommerce: "Ecommerce",
  inventory: "Inventario",
  services: "Servicios",
  finance_ops: "Finanzas y operacion",
  system: "Sistema"
};

const MODULE_GUIDES = {
  business_settings: {
    purpose: "Guarda la identidad del negocio: nombre, moneda, IVA, logo y datos de contacto generales.",
    flow: ["Negocio", "IVA y moneda", "Ordenes", "Pagos", "Documentos"]
  },
  customers: {
    purpose: "Reune a personas o empresas que compran, cotizan, pagan o reciben seguimiento.",
    flow: ["Cliente", "Cotizacion", "Carrito", "Orden", "Pago"]
  },
  categories: {
    purpose: "Ordena productos, servicios y gastos para filtrar, clasificar y mantener consistencia.",
    flow: ["Categoria", "Producto", "Servicio", "Gasto"]
  },
  payment_methods: {
    purpose: "Define los medios de pago permitidos para que no queden nombres escritos de forma distinta.",
    flow: ["Medio de pago", "Pago", "Documento de venta"]
  },
  communications: {
    purpose: "Registra mensajes y seguimiento comercial con clientes y, si existe, con una orden asociada.",
    flow: ["Cliente", "Comunicacion", "Orden", "Seguimiento"]
  },
  orders: {
    purpose: "Congela la operacion comercial con totales, IVA y estado para que el historial no cambie.",
    flow: ["Cotizacion o carrito", "Orden", "Pago", "Documento de venta"]
  },
  order_items: {
    purpose: "Detalla cada linea de la orden con precio y totales snapshot del momento.",
    flow: ["Producto o servicio", "Item de orden", "Orden"]
  },
  payments: {
    purpose: "Registra abonos o pagos reales sobre una orden usando medios de pago consistentes.",
    flow: ["Orden", "Pago", "Documento de venta"]
  },
  sales_documents: {
    purpose: "Representa boletas, facturas y otros documentos emitidos a partir de un pago.",
    flow: ["Pago", "Documento de venta", "Cliente"]
  },
  quotes: {
    purpose: "Sirve para proponer una venta antes de convertirla en orden real.",
    flow: ["Cliente", "Cotizacion", "Orden"]
  },
  quote_items: {
    purpose: "Detalla los productos o servicios cotizados con precio snapshot para evitar cambios posteriores.",
    flow: ["Producto o servicio", "Item cotizado", "Cotizacion"]
  },
  carts: {
    purpose: "Representa una seleccion editable antes de generar una orden definitiva.",
    flow: ["Cliente", "Carrito", "Orden"]
  },
  cart_items: {
    purpose: "Guarda los items temporales del carrito y acumula cantidades del mismo origen.",
    flow: ["Producto o servicio", "Item de carrito", "Carrito"]
  },
  products: {
    purpose: "Administra articulos fisicos con precio, costo, SKU, stock y categoria.",
    flow: ["Categoria", "Producto", "Inventario", "Venta"]
  },
  suppliers: {
    purpose: "Centraliza proveedores para que las compras no dependan de texto libre.",
    flow: ["Proveedor", "Compra", "Inventario"]
  },
  purchases: {
    purpose: "Registra compras del negocio y, si corresponde, puede ingresar stock al inventario.",
    flow: ["Proveedor", "Compra", "Movimiento de inventario", "Producto"]
  },
  inventory_movements: {
    purpose: "Explica por que cambio el stock: entrada, salida, ajuste o devolucion.",
    flow: ["Producto", "Movimiento", "Stock actual"]
  },
  services: {
    purpose: "Administra servicios vendibles con duracion, costo y precio base.",
    flow: ["Categoria", "Servicio", "Cotizacion", "Orden"]
  },
  expenses: {
    purpose: "Registra gastos operativos o informales del negocio con categoria y respaldo.",
    flow: ["Categoria de gasto", "Gasto", "Control financiero"]
  },
  tasks: {
    purpose: "Ayuda a seguir pendientes comerciales u operativos relacionados a clientes u ordenes.",
    flow: ["Cliente u orden", "Tarea", "Seguimiento"]
  },
  documents: {
    purpose: "Adjunta archivos, contratos o comprobantes a clientes, ordenes, pagos o catalogos.",
    flow: ["Entidad relacionada", "Documento", "Respaldo"]
  },
  images: {
    purpose: "Guarda imagenes pensadas para productos o servicios, una por relacion de origen.",
    flow: ["Producto o servicio", "Imagen", "Catalogo"]
  },
  addresses: {
    purpose: "Permite guardar una o varias direcciones por cliente para despacho o referencia.",
    flow: ["Cliente", "Direccion", "Operacion"]
  },
  logs: {
    purpose: "Audita acciones del sistema para revisar quien hizo que y cuando.",
    flow: ["Usuario", "Accion", "Log"]
  },
  client_history: {
    purpose: "Consolida en una vista rapida la actividad comercial completa de un cliente.",
    flow: ["Cliente", "Ordenes", "Pagos", "Documentos"]
  }
};

const MODULE_TAB_GROUPS = [
  {
    label: "Comercial",
    keys: ["customers", "quotes", "quote_items", "carts", "cart_items", "orders", "order_items", "payments", "sales_documents"]
  },
  {
    label: "Catalogo",
    keys: ["products", "services", "categories", "images"]
  },
  {
    label: "Operaciones",
    keys: ["purchases", "suppliers", "inventory_movements", "expenses"]
  },
  {
    label: "CRM",
    keys: ["communications", "tasks", "client_history"]
  },
  {
    label: "Sistema",
    keys: ["business_settings", "logs", "documents", "addresses", "payment_methods"]
  }
];

const TECHNICAL_FIELD_NAMES = new Set([
  "id",
  "created_at",
  "updated_at",
  "created_by",
  "updated_by",
  "email_normalized",
  "password_hash",
  "failed_login_count",
  "locked_until",
  "last_login_at",
  "password_changed_at",
  "is_seed_admin",
  "relations",
  "metadata"
]);

const LONG_FIELD_NAMES = new Set([
  "description",
  "notes",
  "message",
  "address",
  "document_url",
  "url",
  "logo_url",
  "metadata",
  "alt_text"
]);

const TABLE_PRIORITY = [
  "name",
  "title",
  "subject",
  "order_number",
  "folio_number",
  "status",
  "customer_id",
  "category_id",
  "product_id",
  "service_id",
  "supplier_id",
  "payment_method_id",
  "document_type",
  "amount",
  "total_gross_snapshot",
  "total_gross",
  "paid_at",
  "issued_at",
  "spent_at",
  "purchased_at",
  "valid_until",
  "created_at"
];

const FIRST_USE_TOOLTIP_KEY = "admin_help_first_use_v1";
const PRIORITY_TOOLTIP_MODULES = ["documents", "tasks", "categories", "addresses", "customers"];
const PRIORITY_TOOLTIP_FIELDS = {
  documents: ["title", "document_type", "url"],
  tasks: ["title", "priority"],
  categories: ["type"],
  addresses: ["label", "is_default"],
  customers: ["company_name", "tax_id"]
};
const RELATION_TYPE_OPTIONS = {
  documents: [
    { key: "customer_id", label: "Cliente" },
    { key: "order_id", label: "Orden" },
    { key: "payment_id", label: "Pago" },
    { key: "sales_document_id", label: "Documento venta" },
    { key: "product_id", label: "Producto" },
    { key: "service_id", label: "Servicio" },
    { key: "general", label: "Documento general" }
  ],
  tasks: [
    { key: "customer", label: "Cliente", moduleKey: "customers" },
    { key: "order", label: "Orden", moduleKey: "orders" },
    { key: "payment", label: "Pago", moduleKey: "payments" },
    { key: "document", label: "Documento", moduleKey: "documents" }
  ]
};
const FIELD_HELP_CONTENT = {
  title: {
    description: "Nombre visible del registro dentro del sistema.",
    example: "Ejemplo: Contrato de servicio 2026."
  },
  name: {
    description: "Nombre visible del registro dentro del sistema.",
    example: "Ejemplo: Transferencia bancaria."
  },
  status: {
    description: "Controla si el registro esta disponible, pendiente o archivado segun el modulo.",
    example: "Ejemplo: Activo para usarlo normalmente."
  },
  type: {
    description: "Define en que contexto o modulo se usa este registro.",
    example: "Ejemplo: Producto, servicio o gasto."
  },
  document_type: {
    description: "Define como se clasifica este archivo dentro del sistema.",
    example: "Ejemplo: Contrato, comprobante o boleta."
  },
  url: {
    description: "Enlace directo al archivo o respaldo que quieres guardar.",
    example: "Ejemplo: https://mi-dominio.com/contrato.pdf"
  },
  priority: {
    description: "Determina la urgencia de la tarea para seguimiento operativo.",
    example: "Ejemplo: Alta si debe resolverse pronto."
  },
  related_entity: {
    description: "Permite asociar este registro a otro modulo como clientes, ordenes o pagos.",
    example: "Ejemplo: Relacionarlo con una orden para dar contexto."
  },
  taxable: {
    description: "Indica si este producto o servicio debe considerar IVA.",
    example: "Ejemplo: Activo cuando el valor paga impuesto."
  },
  category_id: {
    description: "Relaciona el registro con una categoria para organizarlo mejor.",
    example: "Ejemplo: Servicios tecnicos o Gastos operativos."
  },
  company_name: {
    description: "Empresa asociada al cliente. Si no tiene empresa, puedes marcar Particular.",
    example: "Ejemplo: Comercial Andes SPA."
  },
  tax_id: {
    description: "Identificacion fiscal o RUT para facturacion y respaldo comercial.",
    example: "Ejemplo: 76.123.456-7 o 0 si no lo entrega."
  },
  label: {
    description: "Alias corto para reconocer la direccion rapidamente.",
    example: "Ejemplo: Casa matriz, Bodega o Despacho."
  },
  is_default: {
    description: "Marca esta direccion como la principal o preferida del cliente.",
    example: "Ejemplo: Activala si es la direccion usada con mas frecuencia."
  }
};

let activeModuleKey = CRUD_MODULES[0] ? CRUD_MODULES[0].key : null;
let moduleEditState = {};
let moduleListState = {};
let usersCache = [];
let logPage = 0;
const LOG_LIMIT = 50;
let activeDrawer = null;

function showMessage(element, message) {
  element.textContent = message;
  element.classList.remove("hidden");
}

function hideMessage(element) {
  element.textContent = "";
  element.classList.add("hidden");
}

function getModuleByKey(moduleKey) {
  return CRUD_MODULES.find((item) => item.key === moduleKey) || null;
}

async function api(path, options = {}) {
  const response = await fetch(path, {
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    ...options
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const message = data.error && data.error.message ? data.error.message : "REQUEST_ERROR";
    throw new Error(formatUiError(message));
  }

  return data;
}

function formatUiError(message) {
  const labels = {
    REQUEST_ERROR: "No se pudo completar la solicitud.",
    CAMPO_REQUERIDO: "Falta completar un campo obligatorio.",
    CAMPO_NUMERICO_INVALIDO: "Uno de los campos numericos tiene un valor invalido.",
    CAMPO_NUMERICO_BAJO_MINIMO: "Uno de los numeros esta por debajo del minimo permitido.",
    SELECCIONA_PRODUCTO_O_SERVICIO: "Debes elegir solo un producto o un servicio.",
    DEBE_VINCULAR_DOCUMENTO: "Debes vincular este documento con al menos una entidad.",
    RELACION_REQUERIDA_PARA_CAMPO_AUTO: "Falta una relacion necesaria para completar un campo automatico.",
    RELACION_AUTO_NO_EXISTE: "La relacion usada para completar datos automaticos no existe.",
    FUENTE_PRECIO_REQUERIDA: "Debes elegir el origen del precio.",
    FUENTE_PRECIO_NO_EXISTE: "El producto o servicio elegido para el precio no existe.",
    CARRITO_SIN_ITEMS: "No puedes convertir un carrito vacio en orden.",
    COTIZACION_SIN_ITEMS: "No puedes convertir una cotizacion vacia en orden.",
    CARRITO_YA_CONVERTIDO: "Este carrito ya fue convertido en orden.",
    COTIZACION_YA_CONVERTIDA: "Esta cotizacion ya fue convertida en orden.",
    STOCK_INSUFICIENTE_PARA_MOVIMIENTO: "El movimiento dejaria el stock bajo cero.",
    PRODUCTO_REQUERIDO_PARA_MOVIMIENTO: "Debes indicar el producto del movimiento.",
    CANTIDAD_INVALIDA: "La cantidad debe ser mayor que cero."
  };

  return labels[message] || message;
}

function setLoggedIn(isLoggedIn) {
  loginView.classList.toggle("hidden", isLoggedIn);
  adminView.classList.toggle("hidden", !isLoggedIn);
  logoutButton.classList.toggle("hidden", !isLoggedIn);
  usersSection.classList.toggle("hidden", !INCLUDE_USERS_CRUD);
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function formatDate(value) {
  return value ? new Date(value).toLocaleString() : "-";
}

function formatUser(id) {
  const user = usersCache.find((item) => item.id === id);
  return user ? user.email : "-";
}

function translateValue(value) {
  if (value === null || value === undefined || value === "") return "";
  const key = String(value);
  return VALUE_LABELS[key] || key;
}

function translateDomain(domain) {
  return DOMAIN_LABELS[domain] || domain || "Modulo";
}

function findModuleLabel(moduleKey) {
  const mod = CRUD_MODULES.find((item) => item.key === moduleKey);
  return mod ? mod.label : moduleKey;
}

function relationLabelsFor(mod) {
  return (mod.fields || [])
    .filter((field) => field.type === "relation" && field.relation)
    .map((field) => ({
      fieldLabel: field.label,
      targetLabel: field.relation.labelField || field.relation.moduleKey,
      moduleKey: field.relation.moduleKey
    }));
}

function buildGuideFlow(mod) {
  const guide = MODULE_GUIDES[mod.key];

  if (guide && Array.isArray(guide.flow) && guide.flow.length > 0) {
    return guide.flow;
  }

  const relations = relationLabelsFor(mod);
  const flow = relations.map((item) => item.fieldLabel);

  if (flow.length === 0) {
    return [mod.label, "Uso principal", "Resultado"];
  }

  return [...flow, mod.label];
}

function buildGuidePurpose(mod) {
  const guide = MODULE_GUIDES[mod.key];

  if (guide && guide.purpose) {
    return guide.purpose;
  }

  return "Esta tabla fue pensada para administrar " + mod.label.toLowerCase() + " dentro del flujo del sistema.";
}

function formatFieldValue(field, value, relationOptions) {
  if (field.type === "relation") {
    return formatRelationValue(field, value, relationOptions);
  }

  if (field.type === "select") {
    return translateValue(value);
  }

  if (field.type === "json") {
    return value ? JSON.stringify(value) : "-";
  }

  if (field.type === "date") {
    return value ? String(value).split("T")[0] : "-";
  }

  if (value === true || value === false) {
    return translateValue(value);
  }

  if (value === null || value === undefined || value === "") {
    return "-";
  }

  return value;
}

function readFirstUseState() {
  try {
    return JSON.parse(localStorage.getItem(FIRST_USE_TOOLTIP_KEY) || "{}");
  } catch (error) {
    return {};
  }
}

function markFirstUseSeen(moduleKey) {
  try {
    const current = readFirstUseState();
    current[moduleKey] = true;
    localStorage.setItem(FIRST_USE_TOOLTIP_KEY, JSON.stringify(current));
  } catch (error) {}
}

function shouldAutoOpenHelp(mod, field) {
  if (!mod || !field) return false;
  if (!PRIORITY_TOOLTIP_MODULES.includes(mod.key)) return false;

  const seen = readFirstUseState();
  if (seen[mod.key]) return false;

  return (PRIORITY_TOOLTIP_FIELDS[mod.key] || []).includes(field.name);
}

function getFieldHelp(mod, field, labelOverride) {
  const base = FIELD_HELP_CONTENT[field.name] || {};
  const title = labelOverride || field.label;
  const required = Boolean(field.required);

  if (field.type === "relation") {
    return {
      title,
      required,
      description: base.description || ("Permite vincular este registro con " + field.label.toLowerCase() + " para darle contexto dentro del sistema."),
      example: base.example || ("Ejemplo: Selecciona " + field.label.toLowerCase() + " desde la lista sugerida.")
    };
  }

  if (base.description || base.example) {
    return {
      title,
      required,
      description: base.description || "",
      example: base.example || ""
    };
  }

  return {
    title,
    required,
    description: "Campo usado para completar la informacion visible y operativa del registro.",
    example: field.type === "date"
      ? "Ejemplo: Usa una fecha real del evento o vencimiento."
      : "Ejemplo: Completa solo si aporta contexto o control."
  };
}

function createFieldHelpTooltip(help, autoOpen) {
  const anchor = document.createElement("span");
  anchor.className = "help-anchor" + (autoOpen ? " open" : "");

  const trigger = document.createElement("button");
  trigger.type = "button";
  trigger.className = "help-trigger";
  trigger.textContent = "?";
  trigger.setAttribute("aria-label", "Ver ayuda del campo");

  const tooltip = document.createElement("div");
  tooltip.className = "field-tooltip";

  const title = document.createElement("strong");
  title.textContent = help.title;
  tooltip.appendChild(title);

  const description = document.createElement("span");
  description.textContent = help.description;
  tooltip.appendChild(description);

  if (help.example) {
    const example = document.createElement("span");
    example.textContent = help.example;
    tooltip.appendChild(example);
  }

  if (help.required) {
    const required = document.createElement("span");
    required.className = "required-copy";
    required.textContent = "Obligatorio para guardar este registro.";
    tooltip.appendChild(required);
  }

  trigger.onclick = () => {
    anchor.classList.toggle("open");
  };
  trigger.onblur = () => {
    setTimeout(() => {
      anchor.classList.remove("open");
    }, 120);
  };

  anchor.appendChild(trigger);
  anchor.appendChild(tooltip);
  return anchor;
}

function createFieldLabel(mod, field, labelOverride) {
  const label = document.createElement("label");
  const row = document.createElement("span");
  row.className = "field-label-row";

  const text = document.createElement("span");
  text.textContent = labelOverride || field.label;
  row.appendChild(text);
  row.appendChild(createFieldHelpTooltip(getFieldHelp(mod, field, labelOverride), shouldAutoOpenHelp(mod, field)));
  label.appendChild(row);
  return label;
}

function getRelationPlaceholder(field) {
  const baseLabel = field.label.toLowerCase();
  return "Selecciona " + baseLabel;
}

function describeRelationOption(field, item) {
  const primary = item[field.relation.labelField] || item.name || item.title || item.order_number || item.folio_number || item.email || item.id;
  const extras = [];

  if (item.order_number && item.order_number !== primary) extras.push(item.order_number);
  if (item.folio_number && item.folio_number !== primary) extras.push("Folio " + item.folio_number);
  if (item.email && item.email !== primary) extras.push(item.email);
  if (item.name && item.name !== primary) extras.push(item.name);

  if (String(primary) === String(item.id) && field.label) {
    return field.label + " #" + item.id;
  }

  return extras.length > 0 ? String(primary) + " · " + extras[0] : String(primary);
}

function findActiveRelation(fieldNames, item) {
  const activeField = fieldNames.find((fieldName) => item && item[fieldName]);
  return activeField || "general";
}

function formatDocumentRelation(item, relationOptions) {
  const fields = ["customer_id", "order_id", "payment_id", "sales_document_id", "product_id", "service_id"];

  for (const fieldName of fields) {
    if (!item[fieldName]) continue;
    const field = getModuleByKey("documents").fields.find((entry) => entry.name === fieldName);
    if (!field) continue;
    return field.label + ": " + formatRelationValue(field, item[fieldName], relationOptions);
  }

  return "General";
}

function formatTaskRelation(item, relationOptions) {
  if (item.order_id) {
    const field = getModuleByKey("tasks").fields.find((entry) => entry.name === "order_id");
    return "Orden: " + formatRelationValue(field, item.order_id, relationOptions);
  }

  if (item.customer_id) {
    const field = getModuleByKey("tasks").fields.find((entry) => entry.name === "customer_id");
    return "Cliente: " + formatRelationValue(field, item.customer_id, relationOptions);
  }

  if (item.related_entity && item.related_entity_id) {
    const labels = {
      payment: "Pago",
      document: "Documento"
    };
    const moduleKey = item.related_entity === "payment" ? "payments" : item.related_entity === "document" ? "documents" : null;
    const module = moduleKey ? getModuleByKey(moduleKey) : null;
    const options = module ? (relationOptions[item.related_entity + "_helper"] || []) : [];
    const found = options.find((entry) => String(entry.id) === String(item.related_entity_id));
    const friendly = found ? (found[module.labelField] || found.name || found.id) : item.related_entity_id;
    return (labels[item.related_entity] || "Relacionado") + ": " + friendly;
  }

  return "Sin relacion";
}

function createFieldHelperCheckbox(labelText, helpText, checked, onToggle) {
  const helper = document.createElement("div");
  helper.className = "field-helper";

  const label = document.createElement("label");
  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.checked = checked;
  checkbox.onchange = () => onToggle(checkbox.checked);
  label.appendChild(checkbox);
  label.appendChild(document.createTextNode(labelText));
  helper.appendChild(label);

  if (helpText) {
    const hint = document.createElement("small");
    hint.textContent = helpText;
    helper.appendChild(hint);
  }

  return helper;
}

function decorateFieldWrapper(mod, field, wrapper, input, currentValue) {
  if (mod.key !== "customers") return;

  if (field.name === "company_name") {
    const syncParticular = (checked) => {
      if (checked) {
        input.value = "PARTICULAR";
        input.readOnly = true;
        input.classList.add("soft-readonly");
      } else {
        if (input.value === "PARTICULAR") {
          input.value = "";
        }

        input.readOnly = false;
        input.classList.remove("soft-readonly");
      }
    };

    const helper = createFieldHelperCheckbox(
      "Cliente particular",
      "Marca esta opcion si el cliente no representa una empresa.",
      String(currentValue || "").toUpperCase() === "PARTICULAR",
      syncParticular
    );

    wrapper.appendChild(helper);
    syncParticular(String(currentValue || "").toUpperCase() === "PARTICULAR");
  }

  if (field.name === "tax_id") {
    const syncNoRut = (checked) => {
      if (checked) {
        input.value = "0";
        input.readOnly = true;
        input.classList.add("soft-readonly");
      } else {
        if (String(input.value || "") === "0") {
          input.value = "";
        }

        input.readOnly = false;
        input.classList.remove("soft-readonly");
      }
    };

    const helper = createFieldHelperCheckbox(
      "Sin RUT",
      "Usalo cuando el cliente no entregue RUT o identificacion fiscal.",
      String(currentValue || "") === "0",
      syncNoRut
    );

    wrapper.appendChild(helper);
    syncNoRut(String(currentValue || "") === "0");
  }
}

function createModuleGuide(mod) {
  const wrapper = document.createElement("div");
  wrapper.className = "module-guide";

  const copy = document.createElement("p");
  copy.className = "guide-copy";
  copy.textContent = buildGuidePurpose(mod);
  wrapper.appendChild(copy);

  const relations = relationLabelsFor(mod);

  if (relations.length > 0) {
    const relationWrap = document.createElement("div");
    relationWrap.className = "guide-relations";

    relations.forEach((relation) => {
      const chip = document.createElement("div");
      chip.className = "guide-relation-chip";
      chip.textContent = relation.fieldLabel + " -> " + findModuleLabel(relation.moduleKey);
      relationWrap.appendChild(chip);
    });

    wrapper.appendChild(relationWrap);
  }

  const flow = buildGuideFlow(mod);

  if (flow.length > 0) {
    const flowWrap = document.createElement("div");
    flowWrap.className = "guide-flow";

    flow.forEach((step, index) => {
      const card = document.createElement("div");
      card.className = "guide-card";
      card.style.animationDelay = (index * 0.04) + "s";
      card.innerHTML = "<strong>" + escapeHtml(step) + "</strong><span>Paso " + (index + 1) + " del flujo</span>";
      flowWrap.appendChild(card);

      if (index < flow.length - 1) {
        const arrow = document.createElement("div");
        arrow.className = "guide-arrow";
        arrow.textContent = "->";
        flowWrap.appendChild(arrow);
      }
    });

    wrapper.appendChild(flowWrap);
  }

  return wrapper;
}

function getGroupedModules() {
  const used = new Set();
  const groups = MODULE_TAB_GROUPS.map((group) => {
    const modules = group.keys
      .map((key) => CRUD_MODULES.find((item) => item.key === key))
      .filter(Boolean);

    modules.forEach((mod) => used.add(mod.key));

    return {
      label: group.label,
      modules
    };
  }).filter((group) => group.modules.length > 0);

  const remaining = CRUD_MODULES.filter((mod) => !used.has(mod.key));

  if (remaining.length > 0) {
    groups.push({
      label: "Otros",
      modules: remaining
    });
  }

  return groups;
}

function getModuleListState(key) {
  if (!moduleListState[key]) {
    moduleListState[key] = {
      search: "",
      status: "",
      page: 0,
      pageSize: 8,
      showAdvanced: false
    };
  }

  return moduleListState[key];
}

function isBooleanSelectField(field) {
  return field.type === "select"
    && Array.isArray(field.options)
    && field.options.length === 2
    && field.options.includes("true")
    && field.options.includes("false");
}

function isLongField(field) {
  return field.type === "textarea"
    || field.type === "json"
    || LONG_FIELD_NAMES.has(field.name);
}

function resolveFieldSection(field) {
  const name = field.name;

  if (["name", "title", "sku", "folio_number", "order_number", "document_type", "expense_type", "movement_type", "reference", "subject"].includes(name)) {
    return "Informacion base";
  }

  if (["customer_id", "supplier_id", "category_id", "product_id", "service_id", "payment_method_id", "recipient_name", "company_name", "tax_id", "email", "phone", "address", "city", "region", "country"].includes(name)) {
    return "Contacto y relaciones";
  }

  if (["currency", "tax_rate", "tax_amount", "tax_amount_snapshot", "subtotal_net_snapshot", "total_gross_snapshot", "gross_amount", "net_amount", "amount", "cost_net", "price_net", "price_gross", "base_price_net", "unit_price_net_snapshot", "line_total_net", "line_total_gross_snapshot", "quantity", "stock", "min_stock", "paid_total", "balance_due"].includes(name)) {
    return "Comercial";
  }

  if (["status", "priority", "payment_method", "tax_deductible", "is_default", "source", "channel", "method"].includes(name)) {
    return "Estado y control";
  }

  if (["purchased_at", "paid_at", "issued_at", "valid_until", "due_date", "sent_at", "completed_at", "cancelled_at"].includes(name)) {
    return "Operacion";
  }

  if (["notes", "description", "message", "alt_text", "document_url", "url", "logo_url", "metadata", "reason"].includes(name)) {
    return "Notas y soporte";
  }

  return "Configuracion";
}

function getEditableFields(mod, isEditing) {
  return (mod.fields || []).filter((field) => shouldShowFieldInForm(field, isEditing));
}

function getReadonlyFields(mod) {
  return (mod.fields || []).filter((field) => field.readonly || field.virtual);
}

function getFieldSections(mod, isEditing) {
  const sections = new Map();

  getEditableFields(mod, isEditing).forEach((field) => {
    const section = resolveFieldSection(field);

    if (!sections.has(section)) {
      sections.set(section, []);
    }

    sections.get(section).push(field);
  });

  return Array.from(sections.entries()).map(([title, fields]) => ({ title, fields }));
}

function getVisibleTableFields(mod) {
  const eligible = (mod.fields || []).filter((field) => {
    return !field.virtual
      && !TECHNICAL_FIELD_NAMES.has(field.name)
      && !["notes", "description", "message", "metadata", "url", "document_url", "logo_url", "address"].includes(field.name);
  });

  const sorted = eligible.slice().sort((a, b) => {
    const indexA = TABLE_PRIORITY.indexOf(a.name);
    const indexB = TABLE_PRIORITY.indexOf(b.name);

    if (indexA === -1 && indexB === -1) return 0;
    if (indexA === -1) return 1;
    if (indexB === -1) return -1;
    return indexA - indexB;
  });

  return sorted.slice(0, 6);
}

function getStatusField(mod) {
  return (mod.fields || []).find((field) => field.name === "status" && field.type === "select");
}

function matchesSearch(mod, item, relationOptions, query) {
  const text = query.trim().toLowerCase();
  if (!text) return true;

  const haystack = (mod.fields || []).map((field) => {
    return String(formatFieldValue(field, item[field.name], relationOptions) || "").toLowerCase();
  }).join(" ");

  return haystack.includes(text) || String(item.id).toLowerCase().includes(text);
}

function getFilteredItems(mod, items, relationOptions, state) {
  return items.filter((item) => {
    if (!matchesSearch(mod, item, relationOptions, state.search || "")) {
      return false;
    }

    if (state.status && String(item.status || "") !== String(state.status)) {
      return false;
    }

    return true;
  });
}

function paginateRows(rows, state) {
  const pageSize = Number(state.pageSize || 8);
  const totalPages = Math.max(1, Math.ceil(rows.length / pageSize));
  const page = Math.min(state.page, totalPages - 1);
  const start = page * pageSize;

  state.page = page;

  return {
    page,
    pageSize,
    totalPages,
    rows: rows.slice(start, start + pageSize)
  };
}

function closeDrawer() {
  const overlay = document.getElementById("recordDrawer");
  if (!overlay) return;
  overlay.classList.remove("open");
  activeDrawer = null;
}

function ensureDrawer() {
  let overlay = document.getElementById("recordDrawer");

  if (overlay) {
    return overlay;
  }

  overlay = document.createElement("div");
  overlay.id = "recordDrawer";
  overlay.className = "drawer-backdrop";
  overlay.innerHTML = "<div class='drawer-panel'><div id='drawerBody'></div></div>";
  overlay.onclick = (event) => {
    if (event.target === overlay) {
      closeDrawer();
    }
  };

  document.body.appendChild(overlay);
  return overlay;
}

function openDrawer(mod, item, relationOptions) {
  const overlay = ensureDrawer();
  const body = overlay.querySelector("#drawerBody");
  const allFields = mod.fields || [];

  body.innerHTML = "";

  const head = document.createElement("div");
  head.className = "drawer-head";
  head.innerHTML =
    "<div><h3>" + escapeHtml(mod.label) + "</h3><p class='muted'>Detalle completo del registro.</p></div>";

  const closeButton = document.createElement("button");
  closeButton.className = "secondary inline";
  closeButton.textContent = "Cerrar";
  closeButton.onclick = closeDrawer;
  head.appendChild(closeButton);
  body.appendChild(head);

  const grid = document.createElement("div");
  grid.className = "drawer-grid";

  const allFieldEntries = (allFields || [])
    .filter((field) => {
      if (mod.key === "tasks" && (field.name === "related_entity" || field.name === "related_entity_id")) {
        return false;
      }

      return true;
    })
    .map((field) => ({
      label: field.label,
      value: formatFieldValue(field, item[field.name], relationOptions)
    }));

  if (mod.key === "documents") {
    allFieldEntries.unshift({
      label: "Relacion",
      value: formatDocumentRelation(item, relationOptions)
    });
  }

  if (mod.key === "tasks") {
    allFieldEntries.unshift({
      label: "Relacion",
      value: formatTaskRelation(item, relationOptions)
    });
  }

  const baseEntries = [
    { label: "ID", value: item.id },
    ...allFieldEntries,
    { label: "Creado por", value: formatUser(item.created_by) },
    { label: "Creado", value: formatDate(item.created_at) },
    { label: "Actualizado", value: formatDate(item.updated_at) }
  ];

  baseEntries.forEach((entry) => {
    const card = document.createElement("div");
    card.className = "drawer-item";
    const renderedValue = typeof entry.value === "string" && (entry.value.startsWith("{") || entry.value.startsWith("["))
      ? "<pre>" + escapeHtml(entry.value) + "</pre>"
      : "<strong>" + escapeHtml(entry.value || "-") + "</strong>";
    card.innerHTML = "<span>" + escapeHtml(entry.label) + "</span>" + renderedValue;
    grid.appendChild(card);
  });

  body.appendChild(grid);
  overlay.classList.add("open");
  activeDrawer = { modKey: mod.key, id: item.id };
}

function resetUserForm() {
  editingUserId.value = "";
  document.getElementById("userName").value = "";
  document.getElementById("userEmail").value = "";
  document.getElementById("userPassword").value = "";
  document.getElementById("userPassword").required = true;
  document.getElementById("userRole").value = "user";
  document.getElementById("userStatus").value = "activo";
  userSubmitButton.textContent = "Crear usuario";
  cancelUserEditButton.classList.add("hidden");
}

function fillUserForm(user) {
  editingUserId.value = user.id;
  document.getElementById("userName").value = user.name || "";
  document.getElementById("userEmail").value = user.email || "";
  document.getElementById("userPassword").value = "";
  document.getElementById("userPassword").required = false;
  document.getElementById("userRole").value = user.role || "user";
  document.getElementById("userStatus").value = user.status || "activo";
  userSubmitButton.textContent = "Guardar cambios";
  cancelUserEditButton.classList.remove("hidden");
  userForm.scrollIntoView({ behavior: "smooth", block: "start" });
}

function renderStats(data) {
  const items = [
    ["Usuarios", data.totalUsers],
    ["Activos", data.activeUsers],
    ["Admins", data.admins],
    ["Sesiones", data.activeSessions]
  ];

  stats.innerHTML = "";

  items.forEach((item) => {
    const div = document.createElement("div");
    div.className = "stat";
    div.innerHTML = "<span>" + item[0] + "</span><strong>" + item[1] + "</strong>";
    stats.appendChild(div);
  });
}

function renderUsers(users) {
  usersTable.innerHTML = "";

  users.forEach((user) => {
    const tr = document.createElement("tr");

    tr.innerHTML =
      "<td><span class='mono muted'>" + escapeHtml(user.id) + "</span></td>" +
      "<td>" + escapeHtml(user.name) + "</td>" +
      "<td>" + escapeHtml(user.email) + "</td>" +
      "<td>" + escapeHtml(translateValue(user.role)) + "</td>" +
      "<td>" + escapeHtml(translateValue(user.status)) + "</td>" +
      "<td>" + formatDate(user.created_at) + "</td>" +
      "<td>" + formatDate(user.updated_at) + "</td>" +
      "<td></td>";

    const actions = tr.querySelector("td:last-child");

    const editButton = document.createElement("button");
    editButton.className = "inline secondary";
    editButton.textContent = "Editar";
    editButton.onclick = () => fillUserForm(user);

    const deleteButton = document.createElement("button");
    deleteButton.className = "inline danger";
    deleteButton.textContent = "Eliminar";
    deleteButton.onclick = () => deleteUser(user);

    actions.appendChild(editButton);
    actions.appendChild(deleteButton);
    usersTable.appendChild(tr);
  });
}

async function loadDashboard() {
  const me = await api("/api/auth/me");
  currentAdmin.textContent = "Sesion iniciada como: " + me.user.email;

  const dashboard = await api("/api/admin/dashboard");
  renderStats(dashboard.data);

  const users = await api("/api/users");
  usersCache = users.data || [];
  renderUsers(usersCache);

  renderModuleTabs();

  if (activeModuleKey) {
    await renderActiveModule();
  }
}

async function bootstrap() {
  try {
    await loadDashboard();
    setLoggedIn(true);
  } catch (error) {
    setLoggedIn(false);
  }
}

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  hideMessage(loginMessage);

  try {
    await api("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({
        email: document.getElementById("loginEmail").value,
        password: document.getElementById("loginPassword").value
      })
    });

    await loadDashboard();
    setLoggedIn(true);
  } catch (error) {
    showMessage(loginMessage, error.message);
  }
});

logoutButton.addEventListener("click", async () => {
  try {
    await api("/api/auth/logout", { method: "POST", body: "{}" });
  } catch (error) {}

  setLoggedIn(false);
});

cancelUserEditButton.addEventListener("click", resetUserForm);

userForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  hideMessage(userMessage);

  const id = editingUserId.value;

  const payload = {
    name: document.getElementById("userName").value,
    email: document.getElementById("userEmail").value,
    role: document.getElementById("userRole").value,
    status: document.getElementById("userStatus").value
  };

  const password = document.getElementById("userPassword").value;

  if (!id || password) {
    payload.password = password;
  }

  try {
    if (id) {
      await api("/api/users/" + id, { method: "PUT", body: JSON.stringify(payload) });
      showMessage(userMessage, "Usuario actualizado correctamente.");
    } else {
      await api("/api/users", { method: "POST", body: JSON.stringify(payload) });
      showMessage(userMessage, "Usuario creado correctamente.");
    }

    resetUserForm();
    await loadDashboard();
  } catch (error) {
    showMessage(userMessage, error.message);
  }
});

async function deleteUser(user) {
  if (!confirm("Eliminar usuario " + user.email + "?")) return;

  try {
    await api("/api/users/" + user.id, { method: "DELETE" });
    await loadDashboard();
  } catch (error) {
    alert(error.message);
  }
}

function renderModuleTabs() {
  moduleTabs.innerHTML = "";

  if (CRUD_MODULES.length === 0) {
    moduleContent.innerHTML = "<p>No hay modulos instalados.</p>";
    return;
  }

  getGroupedModules().forEach((group) => {
    const section = document.createElement("div");
    section.className = "tab-section";

    const label = document.createElement("div");
    label.className = "tab-section-label";
    label.textContent = group.label;
    section.appendChild(label);

    const buttons = document.createElement("div");
    buttons.className = "tab-section-buttons";

    group.modules.forEach((mod) => {
      const button = document.createElement("button");
      button.textContent = mod.label;
      button.className = mod.key === activeModuleKey ? "active" : "";
      button.onclick = async () => {
        activeModuleKey = mod.key;
        renderModuleTabs();
        await renderActiveModule();
      };

      buttons.appendChild(button);
    });

    section.appendChild(buttons);
    moduleTabs.appendChild(section);
  });
}

function getActiveModule() {
  return CRUD_MODULES.find((mod) => mod.key === activeModuleKey);
}

async function loadRelationOptions(mod) {
  const result = {};

  for (const field of mod.fields || []) {
    if (field.type === "relation" && field.relation && field.relation.routePath) {
      const response = await api(field.relation.routePath);
      result[field.name] = response.data || [];
    }
  }

  return result;
}

async function loadModuleItems(moduleKey) {
  const mod = getModuleByKey(moduleKey);
  if (!mod) return [];

  const response = await api(mod.routePath);
  return response.data || [];
}

function formatRelationValue(field, value, relationOptions) {
  const options = relationOptions[field.name] || [];
  const found = options.find((item) => String(item.id) === String(value));

  if (!found) return value || "";

  return found[field.relation.labelField] || found.name || found.id;
}

function shouldShowFieldInForm(field, isEditing) {
  if (field.readonly) return false;
  if (isEditing && field.editable === false) return false;
  if (!isEditing && field.createable === false) return false;
  return true;
}

function createFieldInput(field, value, relationOptions) {
  let input;

  if (field.type === "textarea" || field.type === "json") {
    input = document.createElement("textarea");
  } else if (isBooleanSelectField(field)) {
    input = document.createElement("input");
    input.type = "checkbox";
    input.checked = String(value ?? field.defaultValue ?? "false") === "true";
  } else if (field.type === "select") {
    input = document.createElement("select");

    (field.options || []).forEach((option) => {
      const opt = document.createElement("option");
      opt.value = option;
      opt.textContent = translateValue(option);
      input.appendChild(opt);
    });
  } else if (field.type === "relation") {
    input = document.createElement("select");

    if (!field.required) {
      const empty = document.createElement("option");
      empty.value = "";
      empty.textContent = getRelationPlaceholder(field);
      input.appendChild(empty);
    }

    const options = relationOptions[field.name] || [];

    options.forEach((item) => {
      const opt = document.createElement("option");
      opt.value = item.id;
      opt.textContent = describeRelationOption(field, item);
      input.appendChild(opt);
    });
  } else {
    input = document.createElement("input");
    input.type = field.type || "text";
  }

  input.name = field.name;
  if (!isBooleanSelectField(field)) {
    input.value = field.type === "json"
      ? JSON.stringify(value ?? field.defaultValue ?? {}, null, 2)
      : (value ?? field.defaultValue ?? "");
  }
  input.required = Boolean(field.required);

  if (field.type === "number" && field.minValue !== undefined && field.minValue !== null) {
    input.min = field.minValue;
  }

  return input;
}

function renderCustomGuide(copy, flow) {
  const wrapper = document.createElement("div");
  wrapper.className = "module-guide open";

  const paragraph = document.createElement("p");
  paragraph.className = "guide-copy";
  paragraph.textContent = copy;
  wrapper.appendChild(paragraph);

  const flowWrap = document.createElement("div");
  flowWrap.className = "guide-flow";

  flow.forEach((step, index) => {
    const card = document.createElement("div");
    card.className = "guide-card";
    card.style.animationDelay = (index * 0.04) + "s";
    card.innerHTML = "<strong>" + escapeHtml(String(index + 1)) + ". " + escapeHtml(step) + "</strong><span>Guia rapida</span>";
    flowWrap.appendChild(card);
  });

  wrapper.appendChild(flowWrap);
  return wrapper;
}

function createModuleTitleRow(mod, editingItem, purposeText) {
  const titleRow = document.createElement("div");
  titleRow.className = "module-title-row";

  const title = document.createElement("h3");
  title.textContent = editingItem ? mod.label + " - Editando" : mod.label;
  titleRow.appendChild(title);

  const titleActions = document.createElement("div");
  titleActions.className = "module-title-actions";

  const domainBadge = document.createElement("span");
  domainBadge.className = "domain-badge";
  domainBadge.textContent = translateDomain(mod.domain);
  titleActions.appendChild(domainBadge);

  const infoAnchor = document.createElement("div");
  infoAnchor.className = "info-anchor";

  const infoButton = document.createElement("button");
  infoButton.type = "button";
  infoButton.className = "info-trigger";
  infoButton.textContent = "i";
  infoButton.setAttribute("aria-label", "Ver explicacion del modulo");

  const hoverTip = document.createElement("div");
  hoverTip.className = "hover-tip";
  hoverTip.textContent = purposeText || buildGuidePurpose(mod);

  infoAnchor.appendChild(infoButton);
  infoAnchor.appendChild(hoverTip);
  titleActions.appendChild(infoAnchor);
  titleRow.appendChild(titleActions);

  return titleRow;
}

function getAvailableRelationTypes(mod) {
  if (!RELATION_TYPE_OPTIONS[mod.key]) return [];

  return RELATION_TYPE_OPTIONS[mod.key].filter((option) => {
    if (option.key === "general") return true;
    if (option.moduleKey) return Boolean(getModuleByKey(option.moduleKey));

    const field = (mod.fields || []).find((entry) => entry.name === option.key);
    return Boolean(field && (!field.relation || getModuleByKey(field.relation.moduleKey)));
  });
}

async function renderDocumentsModule(mod) {
  const relationOptions = await loadRelationOptions(mod);
  const response = await api(mod.routePath);
  const items = response.data || [];
  const editingItem = moduleEditState[mod.key] || null;
  const listState = getModuleListState(mod.key);
  const filteredItems = getFilteredItems(mod, items, relationOptions, listState);
  const pageInfo = paginateRows(filteredItems, listState);
  const relationFields = ["customer_id", "order_id", "payment_id", "sales_document_id", "product_id", "service_id"];
  const relationTypes = getAvailableRelationTypes(mod);
  const selectedRelationKey = editingItem ? findActiveRelation(relationFields, editingItem) : "general";
  const advancedRows = editingItem ? [
    { label: "ID", value: editingItem.id },
    { label: "Creado por", value: formatUser(editingItem.created_by) },
    { label: "Creado", value: formatDate(editingItem.created_at) },
    { label: "Actualizado", value: formatDate(editingItem.updated_at) }
  ] : [];

  moduleContent.innerHTML = "";
  moduleContent.appendChild(createModuleTitleRow(mod, editingItem, "Adjunta contratos, comprobantes, respaldos o archivos relacionados a una entidad del sistema."));
  moduleContent.appendChild(renderCustomGuide(
    "Adjunta contratos, comprobantes, respaldos o archivos relacionados a una entidad del sistema.",
    ["Define el documento", "Relaciona el documento si corresponde", "Guarda el respaldo"]
  ));

  const shell = document.createElement("div");
  shell.className = "crud-shell";

  const formColumn = document.createElement("div");
  formColumn.className = "crud-column";
  const listColumn = document.createElement("div");
  listColumn.className = "crud-column";

  const formCard = document.createElement("div");
  formCard.className = "subcard";
  formCard.innerHTML = "<div class='subcard-head'><div><h4>" + escapeHtml(editingItem ? "Edicion del documento" : "Adjuntar documento") + "</h4><p>Que documento estas guardando y a que entidad pertenece.</p></div></div>";

  const form = document.createElement("form");

  const documentSection = document.createElement("section");
  documentSection.className = "form-section";
  documentSection.innerHTML = "<div class='form-section-title'><strong>Documento</strong></div>";
  const documentGrid = document.createElement("div");
  documentGrid.className = "compact-grid";

  ["title", "document_type", "url", "status"].forEach((fieldName) => {
    const field = mod.fields.find((entry) => entry.name === fieldName);
    const wrapper = document.createElement("div");
    wrapper.className = "field-card" + (isLongField(field) ? " full" : "");
    wrapper.appendChild(createFieldLabel(mod, field));
    wrapper.appendChild(createFieldInput(field, editingItem ? editingItem[field.name] : undefined, relationOptions));
    documentGrid.appendChild(wrapper);
  });

  documentSection.appendChild(documentGrid);
  form.appendChild(documentSection);

  const relationSection = document.createElement("section");
  relationSection.className = "form-section";
  relationSection.innerHTML = "<div class='form-section-title'><strong>Relacionar con</strong></div><p class='selector-hint'>Elige una sola entidad. Si no corresponde, guardalo como documento general.</p>";
  const relationGrid = document.createElement("div");
  relationGrid.className = "compact-grid";

  const relationTypeField = {
    name: "documents_relation_type",
    label: "Relacionar con",
    type: "select",
    options: relationTypes.map((item) => item.key)
  };
  const relationTypeWrapper = document.createElement("div");
  relationTypeWrapper.className = "field-card";
  relationTypeWrapper.appendChild(createFieldLabel(mod, relationTypeField, "Relacionar con"));
  const relationTypeInput = document.createElement("select");
  relationTypes.forEach((item) => {
    const opt = document.createElement("option");
    opt.value = item.key;
    opt.textContent = item.label;
    relationTypeInput.appendChild(opt);
  });
  relationTypeInput.name = "documents_relation_type";
  relationTypeInput.value = selectedRelationKey;
  relationTypeWrapper.appendChild(relationTypeInput);
  relationGrid.appendChild(relationTypeWrapper);

  const relationValueWrapper = document.createElement("div");
  relationValueWrapper.className = "field-card";
  relationValueWrapper.id = "documentsRelationValue";
  relationGrid.appendChild(relationValueWrapper);

  relationSection.appendChild(relationGrid);
  form.appendChild(relationSection);

  if (advancedRows.length > 0) {
    const configSection = document.createElement("section");
    configSection.className = "form-section";
    const toggleRow = document.createElement("div");
    toggleRow.className = "form-section-title";
    toggleRow.innerHTML = "<strong>Configuracion</strong>";
    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "secondary advanced-toggle";
    toggle.textContent = listState.showAdvanced ? "Ocultar detalles" : "Ver detalles";
    toggle.onclick = async () => {
      listState.showAdvanced = !listState.showAdvanced;
      await renderDocumentsModule(mod);
    };
    toggleRow.appendChild(toggle);
    configSection.appendChild(toggleRow);

    const body = document.createElement("div");
    body.className = "collapsible-body" + (listState.showAdvanced ? " open" : "");
    const grid = document.createElement("div");
    grid.className = "readonly-grid";
    advancedRows.forEach((row) => {
      const card = document.createElement("div");
      card.className = "readonly-card";
      card.innerHTML = "<span>" + escapeHtml(row.label) + "</span><strong>" + escapeHtml(row.value || "-") + "</strong>";
      grid.appendChild(card);
    });
    body.appendChild(grid);
    configSection.appendChild(body);
    form.appendChild(configSection);
  }

  function renderRelationValueField() {
    relationValueWrapper.innerHTML = "";
    const selected = relationTypeInput.value;

    if (selected === "general") {
      const pill = document.createElement("div");
      pill.className = "relation-summary-pill";
      pill.textContent = "Se guardara como Documento general.";
      relationValueWrapper.appendChild(pill);
      return;
    }

    const field = mod.fields.find((entry) => entry.name === selected);
    if (!field) return;

    relationValueWrapper.appendChild(createFieldLabel(mod, field));
    relationValueWrapper.appendChild(createFieldInput(field, editingItem ? editingItem[field.name] : undefined, relationOptions));
  }

  relationTypeInput.onchange = renderRelationValueField;
  renderRelationValueField();

  const actions = document.createElement("div");
  actions.className = "form-actions";

  const submit = document.createElement("button");
  submit.type = "submit";
  submit.textContent = editingItem ? "Guardar cambios" : "Guardar documento";
  actions.appendChild(submit);

  const clear = document.createElement("button");
  clear.type = "button";
  clear.className = "secondary";
  clear.textContent = editingItem ? "Cancelar" : "Limpiar";
  clear.onclick = async () => {
    moduleEditState[mod.key] = null;
    await renderDocumentsModule(mod);
  };
  actions.appendChild(clear);
  form.appendChild(actions);

  form.onsubmit = async (event) => {
    event.preventDefault();

    const payload = {
      title: form.querySelector("[name=\"title\"]").value,
      document_type: form.querySelector("[name=\"document_type\"]").value,
      url: form.querySelector("[name=\"url\"]").value,
      status: form.querySelector("[name=\"status\"]").value
    };

    relationFields.forEach((fieldName) => {
      payload[fieldName] = "";
    });

    const selected = relationTypeInput.value;
    if (selected !== "general") {
      const relationInput = relationValueWrapper.querySelector("[name=\"" + selected + "\"]");
      payload[selected] = relationInput ? relationInput.value : "";
    }

    try {
      if (editingItem) {
        await api(mod.routePath + "/" + editingItem.id, {
          method: "PUT",
          body: JSON.stringify(payload)
        });
        moduleEditState[mod.key] = null;
      } else {
        await api(mod.routePath, {
          method: "POST",
          body: JSON.stringify(payload)
        });
      }

      await renderDocumentsModule(mod);
    } catch (error) {
      alert(error.message);
    }
  };

  formCard.appendChild(form);
  formColumn.appendChild(formCard);

  const listCard = document.createElement("div");
  listCard.className = "subcard";
  listCard.innerHTML = "<div class='subcard-head'><div><h4>Listado de documentos</h4><p>Consulta documentos guardados y revisa a que entidad estan asociados.</p></div></div>";

  const toolbar = document.createElement("div");
  toolbar.className = "toolbar";

  const searchWrap = document.createElement("div");
  searchWrap.className = "field-card";
  searchWrap.innerHTML = "<label>Busqueda</label>";
  const searchInput = document.createElement("input");
  searchInput.placeholder = "Buscar por titulo, tipo o relacion";
  searchInput.value = listState.search || "";
  searchInput.oninput = async () => {
    listState.search = searchInput.value;
    listState.page = 0;
    await renderDocumentsModule(mod);
  };
  searchWrap.appendChild(searchInput);
  toolbar.appendChild(searchWrap);

  const statusField = mod.fields.find((entry) => entry.name === "status");
  const statusWrap = document.createElement("div");
  statusWrap.className = "field-card";
  statusWrap.innerHTML = "<label>Estado</label>";
  const statusSelect = document.createElement("select");
  statusSelect.innerHTML = "<option value=''>Todos</option>";
  (statusField.options || []).forEach((option) => {
    const opt = document.createElement("option");
    opt.value = option;
    opt.textContent = translateValue(option);
    statusSelect.appendChild(opt);
  });
  statusSelect.value = listState.status || "";
  statusSelect.onchange = async () => {
    listState.status = statusSelect.value;
    listState.page = 0;
    await renderDocumentsModule(mod);
  };
  statusWrap.appendChild(statusSelect);
  toolbar.appendChild(statusWrap);

  const pageSizeWrap = document.createElement("div");
  pageSizeWrap.className = "field-card";
  pageSizeWrap.innerHTML = "<label>Filas</label>";
  const pageSizeSelect = document.createElement("select");
  [8, 12, 20].forEach((size) => {
    const opt = document.createElement("option");
    opt.value = String(size);
    opt.textContent = String(size);
    pageSizeSelect.appendChild(opt);
  });
  pageSizeSelect.value = String(listState.pageSize || 8);
  pageSizeSelect.onchange = async () => {
    listState.pageSize = Number(pageSizeSelect.value || 8);
    listState.page = 0;
    await renderDocumentsModule(mod);
  };
  pageSizeWrap.appendChild(pageSizeSelect);
  toolbar.appendChild(pageSizeWrap);

  const resetWrap = document.createElement("div");
  resetWrap.className = "field-card";
  const resetButton = document.createElement("button");
  resetButton.type = "button";
  resetButton.className = "secondary";
  resetButton.textContent = "Limpiar filtros";
  resetButton.onclick = async () => {
    listState.search = "";
    listState.status = "";
    listState.page = 0;
    await renderDocumentsModule(mod);
  };
  resetWrap.appendChild(resetButton);
  toolbar.appendChild(resetWrap);
  listCard.appendChild(toolbar);

  const meta = document.createElement("div");
  meta.className = "list-meta";
  meta.innerHTML =
    "<span class='muted'>Mostrando " + pageInfo.rows.length + " de " + filteredItems.length + " documentos.</span>" +
    "<span class='muted'>Pagina " + (pageInfo.page + 1) + " de " + pageInfo.totalPages + "</span>";
  listCard.appendChild(meta);

  const wrap = document.createElement("div");
  wrap.className = "table-wrap compact";
  const table = document.createElement("table");
  table.innerHTML = "<thead><tr><th>Titulo</th><th>Tipo</th><th>Estado</th><th>Relacion</th><th>Actualizado</th><th>Acciones</th></tr></thead>";
  const tbody = document.createElement("tbody");

  pageInfo.rows.forEach((item) => {
    const tr = document.createElement("tr");
    tr.innerHTML =
      "<td>" + escapeHtml(item.title || "-") + "</td>" +
      "<td>" + escapeHtml(translateValue(item.document_type)) + "</td>" +
      "<td>" + escapeHtml(translateValue(item.status)) + "</td>" +
      "<td>" + escapeHtml(formatDocumentRelation(item, relationOptions)) + "</td>" +
      "<td>" + escapeHtml(formatDate(item.updated_at)) + "</td>" +
      "<td></td>";

    const actionsCell = tr.querySelector("td:last-child");

    const viewButton = document.createElement("button");
    viewButton.className = "inline light";
    viewButton.textContent = "Ver";
    viewButton.onclick = () => openDrawer(mod, item, relationOptions);
    actionsCell.appendChild(viewButton);

    const editButton = document.createElement("button");
    editButton.className = "inline secondary";
    editButton.textContent = "Editar";
    editButton.onclick = async () => {
      moduleEditState[mod.key] = item;
      await renderDocumentsModule(mod);
    };
    actionsCell.appendChild(editButton);

    const deleteButton = document.createElement("button");
    deleteButton.className = "inline danger";
    deleteButton.textContent = "Eliminar";
    deleteButton.onclick = () => deleteModuleItem(mod, item);
    actionsCell.appendChild(deleteButton);

    tbody.appendChild(tr);
  });

  if (pageInfo.rows.length === 0) {
    const tr = document.createElement("tr");
    tr.innerHTML = "<td colspan='6' class='muted'>No hay documentos con los filtros actuales.</td>";
    tbody.appendChild(tr);
  }

  table.appendChild(tbody);
  wrap.appendChild(table);
  listCard.appendChild(wrap);

  const pagination = document.createElement("div");
  pagination.className = "pagination";
  const prev = document.createElement("button");
  prev.className = "secondary";
  prev.textContent = "Anterior";
  prev.disabled = pageInfo.page === 0;
  prev.onclick = async () => {
    listState.page = Math.max(0, pageInfo.page - 1);
    await renderDocumentsModule(mod);
  };
  const next = document.createElement("button");
  next.className = "secondary";
  next.textContent = "Siguiente";
  next.disabled = pageInfo.page >= pageInfo.totalPages - 1;
  next.onclick = async () => {
    listState.page = Math.min(pageInfo.totalPages - 1, pageInfo.page + 1);
    await renderDocumentsModule(mod);
  };
  pagination.appendChild(prev);
  pagination.appendChild(next);
  listCard.appendChild(pagination);

  listColumn.appendChild(listCard);
  shell.appendChild(formColumn);
  shell.appendChild(listColumn);
  moduleContent.appendChild(shell);
  markFirstUseSeen(mod.key);
}

async function renderTasksModule(mod) {
  const relationOptions = await loadRelationOptions(mod);
  relationOptions.payment_helper = getModuleByKey("payments") ? await loadModuleItems("payments") : [];
  relationOptions.document_helper = getModuleByKey("documents") ? await loadModuleItems("documents") : [];

  const response = await api(mod.routePath);
  const items = response.data || [];
  const editingItem = moduleEditState[mod.key] || null;
  const listState = getModuleListState(mod.key);
  const filteredItems = getFilteredItems(mod, items, relationOptions, listState);
  const pageInfo = paginateRows(filteredItems, listState);
  const relationTypes = getAvailableRelationTypes(mod);
  let selectedType = "customer";

  if (editingItem) {
    if (editingItem.order_id) {
      selectedType = "order";
    } else if (editingItem.related_entity === "payment") {
      selectedType = "payment";
    } else if (editingItem.related_entity === "document") {
      selectedType = "document";
    } else {
      selectedType = "customer";
    }
  }

  const advancedRows = editingItem ? [
    { label: "ID", value: editingItem.id },
    { label: "Creado por", value: formatUser(editingItem.created_by) },
    { label: "Creado", value: formatDate(editingItem.created_at) },
    { label: "Actualizado", value: formatDate(editingItem.updated_at) },
    { label: "Relacion interna", value: (editingItem.related_entity || "-") + " / " + (editingItem.related_entity_id || "-") }
  ] : [];

  moduleContent.innerHTML = "";
  moduleContent.appendChild(createModuleTitleRow(mod, editingItem, "Organiza seguimiento comercial u operativo sin exponer detalles tecnicos del modelo."));
  moduleContent.appendChild(renderCustomGuide(
    "Organiza seguimiento comercial u operativo sin exponer detalles tecnicos del modelo.",
    ["Define la tarea", "Relaciona el seguimiento con un registro", "Guarda y da seguimiento"]
  ));

  const shell = document.createElement("div");
  shell.className = "crud-shell";
  const formColumn = document.createElement("div");
  formColumn.className = "crud-column";
  const listColumn = document.createElement("div");
  listColumn.className = "crud-column";

  const formCard = document.createElement("div");
  formCard.className = "subcard";
  formCard.innerHTML = "<div class='subcard-head'><div><h4>" + escapeHtml(editingItem ? "Edicion de seguimiento" : "Nueva tarea o seguimiento") + "</h4><p>Describe la accion y conectala con un cliente, una orden, un pago o un documento.</p></div></div>";

  const form = document.createElement("form");

  const baseSection = document.createElement("section");
  baseSection.className = "form-section";
  baseSection.innerHTML = "<div class='form-section-title'><strong>Informacion base</strong></div>";
  const baseGrid = document.createElement("div");
  baseGrid.className = "compact-grid";

  ["title", "description", "assigned_to", "priority", "status", "due_date", "completed_at"].forEach((fieldName) => {
    const field = mod.fields.find((entry) => entry.name === fieldName);
    if (!field) return;
    const wrapper = document.createElement("div");
    wrapper.className = "field-card" + (isLongField(field) ? " full" : "");
    wrapper.appendChild(createFieldLabel(mod, field));
    wrapper.appendChild(createFieldInput(field, editingItem ? editingItem[field.name] : undefined, relationOptions));
    baseGrid.appendChild(wrapper);
  });

  baseSection.appendChild(baseGrid);
  form.appendChild(baseSection);

  const relationSection = document.createElement("section");
  relationSection.className = "form-section";
  relationSection.innerHTML = "<div class='form-section-title'><strong>Relacionar con</strong></div><p class='selector-hint'>Selecciona el tipo de registro relacionado y luego el registro puntual.</p>";
  const relationGrid = document.createElement("div");
  relationGrid.className = "compact-grid";

  const relationTypeField = {
    name: "tasks_relation_type",
    label: "Relacionar con",
    type: "select",
    options: relationTypes.map((item) => item.key)
  };
  const typeWrapper = document.createElement("div");
  typeWrapper.className = "field-card";
  typeWrapper.appendChild(createFieldLabel(mod, relationTypeField, "Relacionar con"));
  const typeInput = document.createElement("select");
  relationTypes.forEach((item) => {
    const opt = document.createElement("option");
    opt.value = item.key;
    opt.textContent = item.label;
    typeInput.appendChild(opt);
  });
  typeInput.name = "tasks_relation_type";
  typeInput.value = selectedType;
  typeWrapper.appendChild(typeInput);
  relationGrid.appendChild(typeWrapper);

  const valueWrapper = document.createElement("div");
  valueWrapper.className = "field-card";
  valueWrapper.id = "tasksRelationValue";
  relationGrid.appendChild(valueWrapper);
  relationSection.appendChild(relationGrid);
  form.appendChild(relationSection);

  if (advancedRows.length > 0) {
    const configSection = document.createElement("section");
    configSection.className = "form-section";
    const titleRow = document.createElement("div");
    titleRow.className = "form-section-title";
    titleRow.innerHTML = "<strong>Configuracion</strong>";
    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "secondary advanced-toggle";
    toggle.textContent = listState.showAdvanced ? "Ocultar detalles" : "Ver detalles";
    toggle.onclick = async () => {
      listState.showAdvanced = !listState.showAdvanced;
      await renderTasksModule(mod);
    };
    titleRow.appendChild(toggle);
    configSection.appendChild(titleRow);

    const body = document.createElement("div");
    body.className = "collapsible-body" + (listState.showAdvanced ? " open" : "");
    const grid = document.createElement("div");
    grid.className = "readonly-grid";
    advancedRows.forEach((row) => {
      const card = document.createElement("div");
      card.className = "readonly-card";
      card.innerHTML = "<span>" + escapeHtml(row.label) + "</span><strong>" + escapeHtml(row.value || "-") + "</strong>";
      grid.appendChild(card);
    });
    body.appendChild(grid);
    configSection.appendChild(body);
    form.appendChild(configSection);
  }

  function renderTaskRelationField() {
    valueWrapper.innerHTML = "";
    const selected = typeInput.value;
    if (!selected) return;

    const fieldMap = {
      customer: mod.fields.find((entry) => entry.name === "customer_id"),
      order: mod.fields.find((entry) => entry.name === "order_id"),
      payment: { name: "payment_helper", label: "Registro relacionado", relation: { labelField: "id" }, type: "relation" },
      document: { name: "document_helper", label: "Registro relacionado", relation: { labelField: "title" }, type: "relation" }
    };
    const sourceField = fieldMap[selected];
    if (!sourceField) return;

    const labelOverride = selected === "payment" || selected === "document" ? "Registro relacionado" : sourceField.label;
    valueWrapper.appendChild(createFieldLabel(mod, sourceField, labelOverride));

    const select = document.createElement("select");
    select.name = sourceField.name;
    select.innerHTML = "<option value=''>" + (selected === "customer" ? "Selecciona un cliente" : selected === "order" ? "Selecciona una orden" : selected === "payment" ? "Selecciona un pago" : "Selecciona un documento") + "</option>";

    const options = selected === "payment"
      ? relationOptions.payment_helper
      : selected === "document"
        ? relationOptions.document_helper
        : relationOptions[sourceField.name] || [];

    options.forEach((item) => {
      const opt = document.createElement("option");
      opt.value = item.id;
      if (selected === "payment") {
        opt.textContent = "Pago #" + item.id + " · " + translateValue(item.status || "pagado");
      } else if (selected === "document") {
        opt.textContent = (item.title || "Documento") + " · " + translateValue(item.document_type || "archivo");
      } else {
        opt.textContent = describeRelationOption(sourceField, item);
      }
      select.appendChild(opt);
    });

    if (editingItem) {
      if (selected === "customer") select.value = editingItem.customer_id || "";
      if (selected === "order") select.value = editingItem.order_id || "";
      if (selected === "payment" && editingItem.related_entity === "payment") select.value = editingItem.related_entity_id || "";
      if (selected === "document" && editingItem.related_entity === "document") select.value = editingItem.related_entity_id || "";
    }

    valueWrapper.appendChild(select);
  }

  typeInput.onchange = renderTaskRelationField;
  renderTaskRelationField();

  const actions = document.createElement("div");
  actions.className = "form-actions";
  const submit = document.createElement("button");
  submit.type = "submit";
  submit.textContent = editingItem ? "Guardar cambios" : "Crear tarea";
  actions.appendChild(submit);
  const clear = document.createElement("button");
  clear.type = "button";
  clear.className = "secondary";
  clear.textContent = editingItem ? "Cancelar" : "Limpiar";
  clear.onclick = async () => {
    moduleEditState[mod.key] = null;
    await renderTasksModule(mod);
  };
  actions.appendChild(clear);
  form.appendChild(actions);

  form.onsubmit = async (event) => {
    event.preventDefault();

    const payload = {};
    ["title", "description", "assigned_to", "priority", "status", "due_date", "completed_at"].forEach((fieldName) => {
      const input = form.querySelector("[name=\"" + fieldName + "\"]");
      if (input) {
        payload[fieldName] = input.value;
      }
    });

    payload.customer_id = "";
    payload.order_id = "";
    payload.related_entity = "";
    payload.related_entity_id = "";

    const selected = typeInput.value;
    const selectedInput = valueWrapper.querySelector("select");
    const selectedId = selectedInput ? selectedInput.value : "";

    if (selected === "customer") {
      payload.customer_id = selectedId;
      payload.related_entity = selectedId ? "customer" : "";
      payload.related_entity_id = selectedId;
    } else if (selected === "order") {
      payload.order_id = selectedId;
      payload.related_entity = selectedId ? "order" : "";
      payload.related_entity_id = selectedId;
      const foundOrder = (relationOptions.order_id || []).find((item) => String(item.id) === String(selectedId));
      payload.customer_id = foundOrder && foundOrder.customer_id ? foundOrder.customer_id : "";
    } else if (selected === "payment") {
      payload.related_entity = selectedId ? "payment" : "";
      payload.related_entity_id = selectedId;
    } else if (selected === "document") {
      payload.related_entity = selectedId ? "document" : "";
      payload.related_entity_id = selectedId;
    }

    try {
      if (editingItem) {
        await api(mod.routePath + "/" + editingItem.id, {
          method: "PUT",
          body: JSON.stringify(payload)
        });
        moduleEditState[mod.key] = null;
      } else {
        await api(mod.routePath, {
          method: "POST",
          body: JSON.stringify(payload)
        });
      }

      await renderTasksModule(mod);
    } catch (error) {
      alert(error.message);
    }
  };

  formCard.appendChild(form);
  formColumn.appendChild(formCard);

  const listCard = document.createElement("div");
  listCard.className = "subcard";
  listCard.innerHTML = "<div class='subcard-head'><div><h4>Seguimiento registrado</h4><p>Revisa tareas activas, responsables y relacion comercial asociada.</p></div></div>";

  const toolbar = document.createElement("div");
  toolbar.className = "toolbar";
  const searchWrap = document.createElement("div");
  searchWrap.className = "field-card";
  searchWrap.innerHTML = "<label>Busqueda</label>";
  const searchInput = document.createElement("input");
  searchInput.placeholder = "Buscar por titulo, estado o relacion";
  searchInput.value = listState.search || "";
  searchInput.oninput = async () => {
    listState.search = searchInput.value;
    listState.page = 0;
    await renderTasksModule(mod);
  };
  searchWrap.appendChild(searchInput);
  toolbar.appendChild(searchWrap);

  const statusField = mod.fields.find((entry) => entry.name === "status");
  const statusWrap = document.createElement("div");
  statusWrap.className = "field-card";
  statusWrap.innerHTML = "<label>Estado</label>";
  const statusSelect = document.createElement("select");
  statusSelect.innerHTML = "<option value=''>Todos</option>";
  (statusField.options || []).forEach((option) => {
    const opt = document.createElement("option");
    opt.value = option;
    opt.textContent = translateValue(option);
    statusSelect.appendChild(opt);
  });
  statusSelect.value = listState.status || "";
  statusSelect.onchange = async () => {
    listState.status = statusSelect.value;
    listState.page = 0;
    await renderTasksModule(mod);
  };
  statusWrap.appendChild(statusSelect);
  toolbar.appendChild(statusWrap);

  const pageSizeWrap = document.createElement("div");
  pageSizeWrap.className = "field-card";
  pageSizeWrap.innerHTML = "<label>Filas</label>";
  const pageSizeSelect = document.createElement("select");
  [8, 12, 20].forEach((size) => {
    const opt = document.createElement("option");
    opt.value = String(size);
    opt.textContent = String(size);
    pageSizeSelect.appendChild(opt);
  });
  pageSizeSelect.value = String(listState.pageSize || 8);
  pageSizeSelect.onchange = async () => {
    listState.pageSize = Number(pageSizeSelect.value || 8);
    listState.page = 0;
    await renderTasksModule(mod);
  };
  pageSizeWrap.appendChild(pageSizeSelect);
  toolbar.appendChild(pageSizeWrap);

  const resetWrap = document.createElement("div");
  resetWrap.className = "field-card";
  const resetButton = document.createElement("button");
  resetButton.type = "button";
  resetButton.className = "secondary";
  resetButton.textContent = "Limpiar filtros";
  resetButton.onclick = async () => {
    listState.search = "";
    listState.status = "";
    listState.page = 0;
    await renderTasksModule(mod);
  };
  resetWrap.appendChild(resetButton);
  toolbar.appendChild(resetWrap);
  listCard.appendChild(toolbar);

  const meta = document.createElement("div");
  meta.className = "list-meta";
  meta.innerHTML =
    "<span class='muted'>Mostrando " + pageInfo.rows.length + " de " + filteredItems.length + " tareas.</span>" +
    "<span class='muted'>Pagina " + (pageInfo.page + 1) + " de " + pageInfo.totalPages + "</span>";
  listCard.appendChild(meta);

  const wrap = document.createElement("div");
  wrap.className = "table-wrap compact";
  const table = document.createElement("table");
  table.innerHTML = "<thead><tr><th>Titulo</th><th>Prioridad</th><th>Estado</th><th>Relacion</th><th>Vence</th><th>Actualizado</th><th>Acciones</th></tr></thead>";
  const tbody = document.createElement("tbody");

  pageInfo.rows.forEach((item) => {
    const tr = document.createElement("tr");
    tr.innerHTML =
      "<td>" + escapeHtml(item.title || "-") + "</td>" +
      "<td>" + escapeHtml(translateValue(item.priority)) + "</td>" +
      "<td>" + escapeHtml(translateValue(item.status)) + "</td>" +
      "<td>" + escapeHtml(formatTaskRelation(item, relationOptions)) + "</td>" +
      "<td>" + escapeHtml(formatFieldValue({ type: "date" }, item.due_date, relationOptions)) + "</td>" +
      "<td>" + escapeHtml(formatDate(item.updated_at)) + "</td>" +
      "<td></td>";

    const actionsCell = tr.querySelector("td:last-child");
    const viewButton = document.createElement("button");
    viewButton.className = "inline light";
    viewButton.textContent = "Ver";
    viewButton.onclick = () => openDrawer(mod, item, relationOptions);
    actionsCell.appendChild(viewButton);

    const editButton = document.createElement("button");
    editButton.className = "inline secondary";
    editButton.textContent = "Editar";
    editButton.onclick = async () => {
      moduleEditState[mod.key] = item;
      await renderTasksModule(mod);
    };
    actionsCell.appendChild(editButton);

    const deleteButton = document.createElement("button");
    deleteButton.className = "inline danger";
    deleteButton.textContent = "Eliminar";
    deleteButton.onclick = () => deleteModuleItem(mod, item);
    actionsCell.appendChild(deleteButton);

    tbody.appendChild(tr);
  });

  if (pageInfo.rows.length === 0) {
    const tr = document.createElement("tr");
    tr.innerHTML = "<td colspan='7' class='muted'>No hay tareas con los filtros actuales.</td>";
    tbody.appendChild(tr);
  }

  table.appendChild(tbody);
  wrap.appendChild(table);
  listCard.appendChild(wrap);

  const pagination = document.createElement("div");
  pagination.className = "pagination";
  const prev = document.createElement("button");
  prev.className = "secondary";
  prev.textContent = "Anterior";
  prev.disabled = pageInfo.page === 0;
  prev.onclick = async () => {
    listState.page = Math.max(0, pageInfo.page - 1);
    await renderTasksModule(mod);
  };
  const next = document.createElement("button");
  next.className = "secondary";
  next.textContent = "Siguiente";
  next.disabled = pageInfo.page >= pageInfo.totalPages - 1;
  next.onclick = async () => {
    listState.page = Math.min(pageInfo.totalPages - 1, pageInfo.page + 1);
    await renderTasksModule(mod);
  };
  pagination.appendChild(prev);
  pagination.appendChild(next);
  listCard.appendChild(pagination);

  listColumn.appendChild(listCard);
  shell.appendChild(formColumn);
  shell.appendChild(listColumn);
  moduleContent.appendChild(shell);
  markFirstUseSeen(mod.key);
}

async function renderActiveModule() {
  const mod = getActiveModule();

  if (!mod) {
    moduleContent.innerHTML = "<p>No hay modulo activo.</p>";
    return;
  }

  if (mod.special === "logs") {
    await renderLogsModule(mod);
    return;
  }

  if (mod.special === "clientHistory") {
    renderClientHistoryModule(mod);
    return;
  }

  if (mod.key === "documents") {
    await renderDocumentsModule(mod);
    return;
  }

  if (mod.key === "tasks") {
    await renderTasksModule(mod);
    return;
  }

  const relationOptions = await loadRelationOptions(mod);
  const response = await api(mod.routePath);
  const items = response.data || [];
  const editingItem = moduleEditState[mod.key] || null;
  const listState = getModuleListState(mod.key);
  const filteredItems = getFilteredItems(mod, items, relationOptions, listState);
  const pageInfo = paginateRows(filteredItems, listState);
  const visibleTableFields = getVisibleTableFields(mod);
  const statusField = getStatusField(mod);
  const readonlyFields = editingItem ? getReadonlyFields(mod) : [];
  const advancedRows = editingItem ? [
    { label: "ID", value: editingItem.id },
    { label: "Creado por", value: formatUser(editingItem.created_by) },
    { label: "Creado", value: formatDate(editingItem.created_at) },
    { label: "Actualizado", value: formatDate(editingItem.updated_at) }
  ] : [];

  moduleContent.innerHTML = "";

  const titleRow = document.createElement("div");
  titleRow.className = "module-title-row";

  const title = document.createElement("h3");
  title.textContent = editingItem ? mod.label + " - Editando" : mod.label;
  titleRow.appendChild(title);

  const titleActions = document.createElement("div");
  titleActions.className = "module-title-actions";

  const domainBadge = document.createElement("span");
  domainBadge.className = "domain-badge";
  domainBadge.textContent = translateDomain(mod.domain);
  titleActions.appendChild(domainBadge);

  const infoAnchor = document.createElement("div");
  infoAnchor.className = "info-anchor";

  const infoButton = document.createElement("button");
  infoButton.type = "button";
  infoButton.className = "info-trigger";
  infoButton.textContent = "i";
  infoButton.setAttribute("aria-label", "Ver explicacion del modulo");

  const hoverTip = document.createElement("div");
  hoverTip.className = "hover-tip";
  hoverTip.textContent = buildGuidePurpose(mod);

  infoAnchor.appendChild(infoButton);
  infoAnchor.appendChild(hoverTip);
  titleActions.appendChild(infoAnchor);
  titleRow.appendChild(titleActions);
  moduleContent.appendChild(titleRow);

  const guide = createModuleGuide(mod);
  moduleContent.appendChild(guide);

  infoButton.onclick = () => {
    guide.classList.toggle("open");
  };

  const shell = document.createElement("div");
  shell.className = "crud-shell";

  const formColumn = document.createElement("div");
  formColumn.className = "crud-column";
  const listColumn = document.createElement("div");
  listColumn.className = "crud-column";

  const formCard = document.createElement("div");
  formCard.className = "subcard";

  const formHead = document.createElement("div");
  formHead.className = "subcard-head";
  formHead.innerHTML =
    "<div><h4>" + escapeHtml(editingItem ? "Edicion del registro" : "Formulario") + "</h4>" +
    "<p>" + escapeHtml(editingItem ? "Actualiza los datos principales del registro seleccionado." : "Completa solo los campos necesarios para crear un nuevo registro.") + "</p></div>";

  if (advancedRows.length > 0) {
    const advancedButton = document.createElement("button");
    advancedButton.type = "button";
    advancedButton.className = "secondary advanced-toggle";
    advancedButton.textContent = listState.showAdvanced ? "Ocultar avanzado" : "Ver avanzado";
    advancedButton.onclick = async () => {
      listState.showAdvanced = !listState.showAdvanced;
      await renderActiveModule();
    };
    formHead.appendChild(advancedButton);
  }

  formCard.appendChild(formHead);

  if (mod.allowCreate || editingItem) {
    const form = document.createElement("form");

    getFieldSections(mod, Boolean(editingItem)).forEach((section) => {
      const sectionWrap = document.createElement("section");
      sectionWrap.className = "form-section";

      const sectionTitle = document.createElement("div");
      sectionTitle.className = "form-section-title";
      sectionTitle.innerHTML = "<strong>" + escapeHtml(section.title) + "</strong>";
      sectionWrap.appendChild(sectionTitle);

      const grid = document.createElement("div");
      grid.className = "compact-grid";

      section.fields.forEach((field) => {
        const wrapper = document.createElement("div");
        wrapper.className = "field-card" + (isLongField(field) ? " full" : "");
        const currentValue = editingItem ? editingItem[field.name] : undefined;

        if (isBooleanSelectField(field)) {
          wrapper.appendChild(createFieldLabel(mod, field));

          const switchWrap = document.createElement("div");
          switchWrap.className = "switch-field";

          const switchLabel = document.createElement("span");
          switchLabel.className = "switch-label";
          switchLabel.textContent = translateValue(String(currentValue ?? field.defaultValue ?? "false")) || "No";

          const switchOuter = document.createElement("label");
          switchOuter.className = "switch";
          const input = createFieldInput(field, currentValue, relationOptions);
          const track = document.createElement("span");
          track.className = "switch-track";

          input.onchange = () => {
            switchLabel.textContent = input.checked ? "Si" : "No";
          };

          switchOuter.appendChild(input);
          switchOuter.appendChild(track);
          switchWrap.appendChild(switchLabel);
          switchWrap.appendChild(switchOuter);
          wrapper.appendChild(switchWrap);
        } else {
          wrapper.appendChild(createFieldLabel(mod, field));
          const input = createFieldInput(field, currentValue, relationOptions);
          wrapper.appendChild(input);
          decorateFieldWrapper(mod, field, wrapper, input, currentValue);
        }

        grid.appendChild(wrapper);
      });

      sectionWrap.appendChild(grid);
      form.appendChild(sectionWrap);
    });

    const actions = document.createElement("div");
    actions.className = "form-actions";

    const submit = document.createElement("button");
    submit.type = "submit";
    submit.textContent = editingItem ? "Guardar cambios" : "Crear";
    actions.appendChild(submit);

    const clear = document.createElement("button");
    clear.type = "button";
    clear.className = "secondary";
    clear.textContent = editingItem ? "Cancelar" : "Limpiar";
    clear.onclick = async () => {
      if (editingItem) {
        moduleEditState[mod.key] = null;
      }

      await renderActiveModule();
    };
    actions.appendChild(clear);

    form.appendChild(actions);

    form.onsubmit = async (event) => {
      event.preventDefault();

      const payload = {};

      getEditableFields(mod, Boolean(editingItem)).forEach((field) => {
        const input = form.querySelector("[name=\"" + field.name + "\"]");

        if (!input) return;

        if (isBooleanSelectField(field)) {
          payload[field.name] = input.checked ? "true" : "false";
          return;
        }

        payload[field.name] = input.value;
      });

      try {
        if (editingItem) {
          await api(mod.routePath + "/" + editingItem.id, {
            method: "PUT",
            body: JSON.stringify(payload)
          });

          moduleEditState[mod.key] = null;
        } else {
          await api(mod.routePath, {
            method: "POST",
            body: JSON.stringify(payload)
          });
        }

        await renderActiveModule();
      } catch (error) {
        alert(error.message);
      }
    };

    formCard.appendChild(form);
  } else {
    const info = document.createElement("p");
    info.className = "muted";
    info.textContent = "Este modulo no permite creacion manual.";
    formCard.appendChild(info);
  }

  if (readonlyFields.length > 0 && editingItem) {
    const readonlyCard = document.createElement("div");
    readonlyCard.className = "subcard";
    readonlyCard.innerHTML = "<h4>Calculado y solo lectura</h4><p class='muted'>Estos valores se calculan o se completan automaticamente.</p>";

    const grid = document.createElement("div");
    grid.className = "readonly-grid";

    readonlyFields.forEach((field) => {
      const card = document.createElement("div");
      card.className = "readonly-card";
      card.innerHTML =
        "<span>" + escapeHtml(field.label) + "</span><strong>" +
        escapeHtml(formatFieldValue(field, editingItem[field.name], relationOptions)) +
        "</strong>";
      grid.appendChild(card);
    });

    readonlyCard.appendChild(grid);
    formColumn.appendChild(formCard);
    formColumn.appendChild(readonlyCard);
  } else {
    formColumn.appendChild(formCard);
  }

  if (advancedRows.length > 0 && listState.showAdvanced) {
    const advancedCard = document.createElement("div");
    advancedCard.className = "subcard";
    advancedCard.innerHTML = "<h4>Datos tecnicos</h4><p class='muted'>Referencia y auditoria del registro en edicion.</p>";

    const advancedGrid = document.createElement("div");
    advancedGrid.className = "readonly-grid";

    advancedRows.forEach((row) => {
      const card = document.createElement("div");
      card.className = "readonly-card";
      card.innerHTML = "<span>" + escapeHtml(row.label) + "</span><strong>" + escapeHtml(row.value || "-") + "</strong>";
      advancedGrid.appendChild(card);
    });

    advancedCard.appendChild(advancedGrid);
    formColumn.appendChild(advancedCard);
  }

  const listCard = document.createElement("div");
  listCard.className = "subcard";

  const listHead = document.createElement("div");
  listHead.className = "subcard-head";
  listHead.innerHTML =
    "<div><h4>Listado de registros</h4><p>Busca, filtra y revisa los registros mas relevantes del modulo.</p></div>";
  listCard.appendChild(listHead);

  const toolbar = document.createElement("div");
  toolbar.className = "toolbar";

  const searchWrap = document.createElement("div");
  searchWrap.className = "field-card";
  searchWrap.innerHTML = "<label>Busqueda</label>";
  const searchInput = document.createElement("input");
  searchInput.placeholder = "Buscar por nombre, estado, cliente o monto";
  searchInput.value = listState.search || "";
  searchInput.oninput = async () => {
    listState.search = searchInput.value;
    listState.page = 0;
    await renderActiveModule();
  };
  searchWrap.appendChild(searchInput);
  toolbar.appendChild(searchWrap);

  if (statusField) {
    const filterWrap = document.createElement("div");
    filterWrap.className = "field-card";
    filterWrap.innerHTML = "<label>Estado</label>";
    const statusSelect = document.createElement("select");
    statusSelect.innerHTML = "<option value=''>Todos</option>";
    (statusField.options || []).forEach((option) => {
      const opt = document.createElement("option");
      opt.value = option;
      opt.textContent = translateValue(option);
      statusSelect.appendChild(opt);
    });
    statusSelect.value = listState.status || "";
    statusSelect.onchange = async () => {
      listState.status = statusSelect.value;
      listState.page = 0;
      await renderActiveModule();
    };
    filterWrap.appendChild(statusSelect);
    toolbar.appendChild(filterWrap);
  }

  const pageSizeWrap = document.createElement("div");
  pageSizeWrap.className = "field-card";
  pageSizeWrap.innerHTML = "<label>Filas</label>";
  const pageSizeSelect = document.createElement("select");
  [8, 12, 20].forEach((size) => {
    const opt = document.createElement("option");
    opt.value = String(size);
    opt.textContent = String(size);
    pageSizeSelect.appendChild(opt);
  });
  pageSizeSelect.value = String(listState.pageSize || 8);
  pageSizeSelect.onchange = async () => {
    listState.pageSize = Number(pageSizeSelect.value || 8);
    listState.page = 0;
    await renderActiveModule();
  };
  pageSizeWrap.appendChild(pageSizeSelect);
  toolbar.appendChild(pageSizeWrap);

  const resetToolbar = document.createElement("div");
  resetToolbar.className = "field-card";
  const resetButton = document.createElement("button");
  resetButton.type = "button";
  resetButton.className = "secondary";
  resetButton.textContent = "Limpiar filtros";
  resetButton.onclick = async () => {
    listState.search = "";
    listState.status = "";
    listState.page = 0;
    await renderActiveModule();
  };
  resetToolbar.appendChild(resetButton);
  toolbar.appendChild(resetToolbar);
  listCard.appendChild(toolbar);

  const meta = document.createElement("div");
  meta.className = "list-meta";
  meta.innerHTML =
    "<span class='muted'>Mostrando " + pageInfo.rows.length + " de " + filteredItems.length + " registros.</span>" +
    "<span class='muted'>Pagina " + (pageInfo.page + 1) + " de " + pageInfo.totalPages + "</span>";
  listCard.appendChild(meta);

  const wrap = document.createElement("div");
  wrap.className = "table-wrap compact";

  const table = document.createElement("table");
  const thead = document.createElement("thead");
  const tbody = document.createElement("tbody");

  thead.innerHTML =
    "<tr><th>ID</th>" +
    visibleTableFields.map((field) => "<th>" + escapeHtml(field.label) + "</th>").join("") +
    "<th>Actualizado</th><th>Acciones</th></tr>";

  pageInfo.rows.forEach((item) => {
    const tr = document.createElement("tr");
    tr.innerHTML =
      "<td><span class='mono'>" + escapeHtml(item.id) + "</span></td>" +
      visibleTableFields.map((field) => {
        return "<td>" + escapeHtml(formatFieldValue(field, item[field.name], relationOptions)) + "</td>";
      }).join("") +
      "<td>" + formatDate(item.updated_at) + "</td>" +
      "<td></td>";

    const actions = tr.querySelector("td:last-child");

    const viewButton = document.createElement("button");
    viewButton.className = "inline light";
    viewButton.textContent = "Ver";
    viewButton.onclick = () => openDrawer(mod, item, relationOptions);
    actions.appendChild(viewButton);

    if (mod.allowUpdate) {
      const editButton = document.createElement("button");
      editButton.className = "inline secondary";
      editButton.textContent = "Editar";
      editButton.onclick = async () => {
        moduleEditState[mod.key] = item;
        await renderActiveModule();
      };
      actions.appendChild(editButton);
    }

    if (Array.isArray(mod.actions)) {
      for (const action of mod.actions) {
        if (action.key !== "convert_to_order") continue;

        const actionButton = document.createElement("button");
        actionButton.className = "inline action";
        actionButton.textContent = action.label;
        actionButton.onclick = async () => {
          const sourceLabel = mod.key === "quotes" ? "cotizacion" : "carrito";
          if (!confirm("Convertir este " + sourceLabel + " en orden?")) return;

          try {
            await api(mod.routePath + "/" + item.id + "/" + action.routeSuffix, {
              method: action.method || "POST",
              body: "{}"
            });

            await loadDashboard();
          } catch (error) {
            alert(error.message);
          }
        };

        actions.appendChild(actionButton);
      }
    }

    if (mod.allowDelete) {
      const deleteButton = document.createElement("button");
      deleteButton.className = "inline danger";
      deleteButton.textContent = "Eliminar";
      deleteButton.onclick = () => deleteModuleItem(mod, item);
      actions.appendChild(deleteButton);
    }

    tbody.appendChild(tr);
  });

  if (pageInfo.rows.length === 0) {
    const tr = document.createElement("tr");
    tr.innerHTML = "<td colspan='" + (visibleTableFields.length + 3) + "' class='muted'>No hay resultados con los filtros actuales.</td>";
    tbody.appendChild(tr);
  }

  table.appendChild(thead);
  table.appendChild(tbody);
  wrap.appendChild(table);
  listCard.appendChild(wrap);

  const pagination = document.createElement("div");
  pagination.className = "pagination";

  const prev = document.createElement("button");
  prev.className = "secondary";
  prev.textContent = "Anterior";
  prev.disabled = pageInfo.page === 0;
  prev.onclick = async () => {
    listState.page = Math.max(0, pageInfo.page - 1);
    await renderActiveModule();
  };

  const next = document.createElement("button");
  next.className = "secondary";
  next.textContent = "Siguiente";
  next.disabled = pageInfo.page >= pageInfo.totalPages - 1;
  next.onclick = async () => {
    listState.page = Math.min(pageInfo.totalPages - 1, pageInfo.page + 1);
    await renderActiveModule();
  };

  pagination.appendChild(prev);
  pagination.appendChild(next);
  listCard.appendChild(pagination);

  listColumn.appendChild(listCard);
  shell.appendChild(formColumn);
  shell.appendChild(listColumn);
  moduleContent.appendChild(shell);
  markFirstUseSeen(mod.key);
}

async function renderLogsModule(mod) {
  const offset = logPage * LOG_LIMIT;
  const response = await api(mod.routePath + "?limit=" + LOG_LIMIT + "&offset=" + offset);
  const items = response.data || [];

  moduleContent.innerHTML = "";

  const titleRow = document.createElement("div");
  titleRow.className = "module-title-row";
  titleRow.innerHTML =
    "<h3>Logs</h3><div class='module-title-actions'><span class='domain-badge'>Sistema</span></div>";
  moduleContent.appendChild(titleRow);

  const card = document.createElement("div");
  card.className = "subcard";

  const head = document.createElement("div");
  head.className = "subcard-head";
  head.innerHTML =
    "<div><h4>Actividad reciente</h4><p>Auditoria del sistema con relaciones y metadata asociada.</p></div>";
  card.appendChild(head);

  const pagination = document.createElement("div");
  pagination.className = "pagination";

  const prev = document.createElement("button");
  prev.className = "secondary";
  prev.textContent = "Anterior";
  prev.disabled = logPage === 0;
  prev.onclick = async () => {
    logPage = Math.max(0, logPage - 1);
    await renderLogsModule(mod);
  };

  const current = document.createElement("span");
  current.className = "muted";
  current.textContent = "Pagina " + (logPage + 1) + " - 50 movimientos";

  const next = document.createElement("button");
  next.className = "secondary";
  next.textContent = "Siguiente";
  next.disabled = items.length < LOG_LIMIT;
  next.onclick = async () => {
    logPage += 1;
    await renderLogsModule(mod);
  };

  pagination.appendChild(prev);
  pagination.appendChild(current);
  pagination.appendChild(next);
  card.appendChild(pagination);

  const wrap = document.createElement("div");
  wrap.className = "table-wrap compact";

  const table = document.createElement("table");
  const thead = document.createElement("thead");
  const tbody = document.createElement("tbody");

  thead.innerHTML = "<tr><th>ID</th><th>Fecha</th><th>Usuario</th><th>Accion</th><th>Entidad</th><th>ID entidad</th><th>Relaciones</th></tr>";

  items.forEach((item) => {
    const tr = document.createElement("tr");
    const detailsId = "log-rel-" + item.id;

    tr.innerHTML =
      "<td><span class='mono'>" + escapeHtml(item.id) + "</span></td>" +
      "<td>" + formatDate(item.created_at) + "</td>" +
      "<td>" + escapeHtml(formatUser(item.user_id)) + "</td>" +
      "<td>" + escapeHtml(item.action) + "</td>" +
      "<td>" + escapeHtml(item.entity) + "</td>" +
      "<td><span class='mono'>" + escapeHtml(item.entity_id) + "</span></td>" +
      "<td><button class='inline light' data-target='" + detailsId + "'>&gt;</button><pre id='" + detailsId + "' class='compact-json'>" + escapeHtml(JSON.stringify({ relations: item.relations, metadata: item.metadata }, null, 2)) + "</pre></td>";

    tbody.appendChild(tr);
  });

  table.appendChild(thead);
  table.appendChild(tbody);
  wrap.appendChild(table);
  card.appendChild(wrap);
  moduleContent.appendChild(card);

  moduleContent.querySelectorAll("button[data-target]").forEach((button) => {
    button.onclick = () => {
      const el = document.getElementById(button.dataset.target);
      el.classList.toggle("open");
    };
  });
}

function renderClientHistoryModule(mod) {
  moduleContent.innerHTML = "";

  const titleRow = document.createElement("div");
  titleRow.className = "module-title-row";
  titleRow.innerHTML =
    "<h3>Vista por cliente</h3><div class='module-title-actions'><span class='domain-badge'>CRM</span></div>";
  moduleContent.appendChild(titleRow);

  const shell = document.createElement("div");
  shell.className = "crud-shell";

  const formColumn = document.createElement("div");
  formColumn.className = "crud-column";
  const resultColumn = document.createElement("div");
  resultColumn.className = "crud-column";

  const formCard = document.createElement("div");
  formCard.className = "subcard";
  formCard.innerHTML =
    "<div class='subcard-head'><div><h4>Consulta de cliente</h4><p>Busca una vista consolidada con ordenes, pagos y documentos.</p></div></div>";

  const form = document.createElement("form");

  const section = document.createElement("section");
  section.className = "form-section";
  section.innerHTML = "<div class='form-section-title'><strong>Busqueda</strong></div>";

  const grid = document.createElement("div");
  grid.className = "compact-grid";
  grid.innerHTML =
    "<div class='field-card'><label>ID cliente</label><input name='client_id' type='number' required /></div>" +
    "<div class='field-card'><label>Accion</label><button type='submit'>Buscar historial</button></div>";
  section.appendChild(grid);
  form.appendChild(section);
  formCard.appendChild(form);
  formColumn.appendChild(formCard);

  const result = document.createElement("div");
  result.id = "clientHistoryResult";
  result.className = "subcard";
  result.innerHTML = "<h4>Resumen del cliente</h4><p class='muted'>Ingresa un cliente para ver su trazabilidad comercial.</p>";

  form.onsubmit = async (event) => {
    event.preventDefault();

    const formData = new FormData(form);
    const clientId = formData.get("client_id");

    try {
      const response = await api(mod.routePath + "/" + clientId);
      renderClientHistoryResult(result, response.data);
    } catch (error) {
      alert(error.message);
    }
  };

  resultColumn.appendChild(result);
  shell.appendChild(formColumn);
  shell.appendChild(resultColumn);
  moduleContent.appendChild(shell);
}

function renderClientHistoryResult(container, data) {
  const customer = data.customer;

  if (!customer) {
    container.innerHTML = "<h4>Resumen del cliente</h4><div class='message'>Cliente no encontrado.</div>";
    return;
  }

  container.innerHTML = "<h4>Resumen del cliente</h4>";

  const box = document.createElement("div");
  box.className = "history-box";
  box.innerHTML =
    "<h3>Cliente #" + escapeHtml(customer.id) + "</h3>" +
    "<p><strong>" + escapeHtml(customer.name) + "</strong></p>" +
    "<p class='muted'>" + escapeHtml(customer.email || "") + " " + escapeHtml(customer.phone || "") + "</p>";

  container.appendChild(box);

  renderHistoryTable(container, "Ordenes", data.orders || []);
  renderHistoryTable(container, "Items de orden", data.orderItems || []);
  renderHistoryTable(container, "Pagos", data.payments || []);
  renderHistoryTable(container, "Documentos de venta", data.salesDocuments || []);
  renderHistoryTable(container, "Documentos", data.documents || []);
}

function renderHistoryTable(container, title, rows) {
  const box = document.createElement("div");
  box.className = "history-box";

  const keys = rows[0] ? Object.keys(rows[0]) : [];

  box.innerHTML = "<h3>" + escapeHtml(title) + "</h3>";

  if (rows.length === 0) {
    box.innerHTML += "<p class='muted'>Sin registros.</p>";
    container.appendChild(box);
    return;
  }

  const wrap = document.createElement("div");
  wrap.className = "table-wrap compact";

  const table = document.createElement("table");
  table.innerHTML =
    "<thead><tr>" + keys.map((key) => "<th>" + escapeHtml(key) + "</th>").join("") + "</tr></thead>" +
    "<tbody>" +
    rows.map((row) => "<tr>" + keys.map((key) => "<td>" + escapeHtml(row[key]) + "</td>").join("") + "</tr>").join("") +
    "</tbody>";

  wrap.appendChild(table);
  box.appendChild(wrap);
  container.appendChild(box);
}

async function deleteModuleItem(mod, item) {
  if (!confirm("Eliminar registro ID " + item.id + "?")) return;

  try {
    await api(mod.routePath + "/" + item.id, {
      method: "DELETE"
    });

    await renderActiveModule();
  } catch (error) {
    alert(error.message);
  }
}

bootstrap();
*/});
}

module.exports = {
  generatedAdminHtml,
  generatedAdminJs
};
