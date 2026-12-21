# Create or extend a shared UI control

Start with the project's component catalogue, theme and a neighbouring control. Apply the UI and file rules selected by the router.

1. Exercise the closest existing component in its showcase. If all consumers should change, fix the default. If both behaviours are meaningful, expose a small semantic variant or content slot. Add a control only when it has a distinct job.
2. Define the value, change or commit event, label, error, disabled state and focus contract. The feature supplies data and actions. Keep record fetching, domain names and page state outside the control.
3. Place the component and its private model beside peers in the shared UI family. Export the public surface from the library. Use the theme for size, surfaces, type, focus and motion. A select and text input of the same size should align without consumer CSS.
4. Test value changes and edge cases in watch mode. Exercise the public API in the showcase and one real consumer. Check keyboard navigation, touch, long labels, disabled and error states, light and dark themes, and dimensions before and after interaction. For popovers, check clipping, dismissal and focus return inside a dialog.

Remove superseded local handlers and styles. A second page should be able to use the control without copying the first page.
