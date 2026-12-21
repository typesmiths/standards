# Add a module page

Use the UI and file rules selected by the router. Follow one existing route from its module export to its page, store and public contract.

1. Identify the user's primary decision and action. Use a scrolling page for an overview or a full-height list template when the grid owns scrolling. Keep supporting detail in tabs or a drill-down. Make complex, independently navigable records addressable by URL.
2. Register the path, route parameters and navigation metadata with the owning module. Use the existing shell outlet. Test a direct URL, navigation selection, refresh and Back.
3. Read the module store at the page boundary. Retain only the live topics needed for the current route and release them on change or disposal. Pass small values and callbacks to sections. Keep business decisions in the domain.
4. Compose the heading, actions, toolbar, summary and body from the library. Keep comparisons in aligned grid columns. Make a selected record explicit beside any figures it controls. Use stable placeholders while related data loads. Preserve filters and scroll position on return where applicable.
5. Watch the store or model spec. Cover initial empty data, error recovery and switching records before a response arrives. In the browser, check a narrow screen, long content, sticky controls and which element scrolls.
