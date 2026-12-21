# Add a dialog or panel

Use the UI and file rules selected by the router. Identify the caller, the edited record and the operation that commits it.

1. Prefer inline editing for a single simple value, a panel for a focused drill-down, and a workspace dialog or page for a multi-part editor. Use a wizard when later steps depend on earlier choices. Preserve answers on Back.
2. Give the owner a stable ID and a close action. Let it resolve current data from the store. Give presentation components values and callbacks. For an editor opened inside an editor, explicitly distinguish staged input from persisted state.
3. Start a clean draft when the record changes. Loading and read-only previews should never announce a save. Ignore late previews. Keep the heading and actions reachable as the body scrolls.
4. Validate and submit one logical change. For a shared record, use the [write guide](write.md) to preserve the original values and handle conflicts. Keep unsaved input on failure or while a previous save completes. Confirm discarding dirty changes and destructive actions. After dismissal, restore focus to the opener.
5. Watch tests for clean open, dirty close, save and retry, edits during save and switching IDs. Check keyboard traversal, Escape closing only the top layer, overlays above scrollbars, and the primary action on mobile.
