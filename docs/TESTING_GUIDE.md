# Testing guide

Run the checks from the project root with the dependencies installed.

```sh
pnpm typecheck
pnpm test
pnpm build
```

Vitest checks stable object IDs, component and technical reference resolution, VM and host mappings, invalid data rejection, selection projections, communication highlights and registration. The project currently has no separate lint command.

## Browser verification

1. Open the Vite development server and check the initial architecture workspace. Open **Dashboard** and launch Cisco UCCE.
2. Select Router A in the Logical View. Inspect its highlighted Logger, PG and peer Router relationships. Check the connection descriptions in the inspector.
3. Switch to Deployment and Physical views. Verify Rogger A, its VM and Host A are marked while the inspector retains Router A.
4. Select Host A in the Physical View. Verify its VMs and network connections, then return to Logical View and check its application roles.
5. Zoom in and out, drag the background to pan, reset, and repeat using keyboard controls. Use Enter or Space to select and Escape to clear.
6. Open the catalogue, search for Logger and inspect a result. Open that object in the architecture.
7. Switch theme, reload, and verify the preference persists. Open About and verify the disclosure and Cisco chapter links.
8. Check a tablet-sized viewport and resize to a narrow phone width. Verify navigation and diagram controls remain available.
9. Open the production preview and repeat the selection check. Inspect the developer console and requests for runtime errors and unexpected external services.

## Fullscreen verification

Enter fullscreen from each of the three architecture views. Check that the diagram fits the available display, the main navigation and inspector are hidden, and the view tabs and zoom controls stay available. Select an object, switch views and press Escape with the diagram focused. The inspector should reopen with the same selection. Repeat using the fullscreen button to exit. When the browser blocks native fullscreen, verify that the diagram expands to the app viewport and Escape still preserves the selection.

## Call Flow verification

Open **Call Flow** and advance through the nine steps using the buttons and the step list. Check forward and return Routing Control arrows, independent SIP highlighting, and distinct RTP paths from ingress to the Voice Browser and then to the agent phone. Verify that Stop freezes the step, Previous and Next move one step at a time, Play stops at the last step, and Restart returns to the first step. Switch themes and return to an architecture tab to verify its selection. Unit tests cover scenario references, media endpoints, route direction and playback transitions.

## Language verification

Select **ไทย** beside the theme button. Check catalog descriptions and Thai search, the inspector’s responsibilities and connection descriptions, and all Call Flow steps. Switch languages with a component selected and again during playback to confirm the current component and step stay active. Reload in Thai mode and verify the preference persists. Then return to English and confirm both the UI and technical copy return to English.

In Call Flow, enter and exit fullscreen at a step beyond the first. Check that step details, traffic highlights and playback controls remain usable, and that Escape preserves both the step and playback state. Check the same controls in Thai and with native fullscreen blocked.

Change Font size beside the language selector and check all three architecture views, Call Flow, the component catalogue, dashboard and About. Verify diagram labels fit at Large and selection and playback stay in place. Change size from beside the tabs in fullscreen and verify it persists on exit and after a reload.

On desktop, hide the sidebar while a component is selected and again during Call Flow. Verify that the workspace expands, the top bar stays available, and selection or the current step stays in place. Restore the sidebar from the same control. Check the narrow-screen navigation drawer and the browser’s saved desktop preference.

## Failure Simulation verification

Select each failure independently and switch between Normal and Fault for all three call phases. Check that only the selected service is marked Down, no active route reaches it, and alternate, interrupted and conditional routes remain visually distinct. Confirm that reporting-only failures preserve the shown call paths.

Open Troubleshoot from symptoms. Choose a diagnostic tool and verify the inspection cue appears before the check is opened. Confirm the simulated result and follow-up appear after opening it. A wrong guess keeps the answer hidden, while a correct guess or explicit reveal shows the answer and the comparison for linked service outages. Start a new incident and check that the previous evidence and result are cleared. Verify Thai copy, fullscreen and narrow-screen navigation.

In Timeline, verify Before failure, Service Down, Failover and Recovery in that order. Check that all three call-state impact descriptions are visible and that the diagram phase can be changed independently. Verify that Down does not activate the backup early and that the Agent PG and VRU PG examples retain the B-side active path after recovery. Play, Stop, Previous, Next and Restart should behave like Call Flow. In practice, a wrong answer should keep the Timeline hidden. Both a correct answer and explicit reveal should open it at Before failure.

Check the three new symptom cases. For Reports, compare Service Control and the failing CUIC Historical Data Source test. For Agent Config, compare the access error and the Distributor’s UcceConfig membership. For Finesse, compare the effective Team Desktop Layout and Browser Network requests. Switch tools and confirm opened results remain available until the incident changes. No failure timeline should appear for these three cases.

## Call Flow Mapping verification

Open mapping from a numbered Call Flow step and verify the same step is selected. Check all nine steps for participants, traffic type and direction. In step 3, open Logical View to verify CVP-A, PG-A, Router-A and their two traffic links; open Physical View to verify the three VM placements and Host A. Ensure Logger is not highlighted merely because it shares the Rogger VM. In step 9, verify the Gateway is shown as an external endpoint and the agent phone is marked without a physical mapping. Verify going back to mapping retains the step and selecting an architecture object exits trace mode.
