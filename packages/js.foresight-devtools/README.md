# js.foresight-devtools

[![npm version](https://img.shields.io/npm/v/js.foresight-devtools?style=flat&logo=npm&logoColor=white&colorA=000000&colorB=000000)](https://www.npmjs.com/package/js.foresight-devtools)
[![npm downloads](https://img.shields.io/npm/dt/js.foresight-devtools?style=flat&logo=npm&logoColor=white&colorA=000000&colorB=000000)](https://www.npmjs.com/package/js.foresight-devtools)
[![core downloads](https://img.shields.io/npm/dt/js.foresight?label=core%20downloads&style=flat&logo=npm&logoColor=white&colorA=000000&colorB=000000)](https://www.npmjs.com/package/js.foresight)

`ForesightJS` offers dedicated [Development Tools](https://github.com/spaansba/ForesightJS/tree/main/packages/js.foresight-devtools), to help you better understand and fine-tune how `ForesightJS` works within your application. You can see the development tools in action on the [playground page](https://foresightjs.com/#playground), which includes visual trajectory indicators, element boundaries, and a control panel in the bottom-right corner.

They are built entirely on `ForesightJS`'s [built-in events](https://foresightjs.com/docs/events), so they double as a working example of what you can build on the same event system.

Since the devtools observe the `ForesightManager` directly, they work with every Foresight integration that is based on the the [`js.foresight`](https://foresightjs.com/docs/getting-started/quick-start) core.

## Installation

To install the `ForesightJS` Development Tools package, use your preferred package manager:

```bash
pnpm add -D js.foresight-devtools
# or
npm install -D js.foresight-devtools
# or
yarn add -D js.foresight-devtools
```

## Enabling Development Tools

```javascript
import { ForesightManager } from "js.foresight"
import { ForesightDevtools } from "js.foresight-devtools"

// Initialize ForesightJS
ForesightManager.initialize({})

// Initialize the development tools (all options are optional)
ForesightDevtools.initialize({
  show: {
    controlPanel: true, // show the floating control panel
    nameTags: true, // show the element name above each registered element
    elementOverlays: true, // show the hit-slop boundary around each registered element
    mouseTrajectory: true, // show the predicted mouse trajectory line
    scrollTrajectory: true, // show the predicted scroll trajectory line
  },
  isControlPanelDefaultMinimized: false, // optional setting which allows you to minimize the control panel on default
  sortElementList: "visibility", // optional setting for how the elements in the control panel are sorted
  logging: {
    logLocation: "controlPanel", // Where to log the Foresight Events
    callbackCompleted: true,
    callbackInvoked: true,
    elementRegistered: false,
    elementUnregistered: false,
    managerSettingsChanged: true,
    mouseTrajectoryUpdate: false, // dont log this to the devtools
    scrollTrajectoryUpdate: false, // dont log this to the devtools
    deviceStrategyChanged: true,
  },
})
```

## Development Tools Features

Once enabled, the `ForesightJS` Development Tools add several visual layers to your application, including mouse and scroll trajectories and element hitboxes. A control panel also appears in the bottom-right corner of the screen.

### Control Panel

The control panel provides three main tabs for debugging and configuration. Each tab serves a specific purpose in understanding and tuning ForesightJS behavior.

#### Settings Tab

The Settings tab provides controls for mouse, keyboard, scroll, touch, and connection settings. Configure `defaultHitSlop` and `setDataAttributes` through the [manager API](https://foresightjs.com/docs/configuration/global-settings). Changes made through the panel update the `ForesightManager` configuration.

#### Elements Tab

The Elements tab displays a overview of all currently registered elements within the `ForesightManage`r. Each element entry shows its current status through color-coded indicators:

- 🟢 **Green** - Active visible elements in desktop mode
- ⚫ **Grey** - Active invisible elements in desktop mode
- 🟣 **Purple** - Active elements while in touch device mode (all elements, we dont track visibility in this mode)
- 🟡 **Yellow** - Elements which callbacks are currently executing
- 🔘 **Light Gray** - Inactive elements

Each element can also be expanded to reveal its [`ForesightElementState`](https://foresightjs.com/docs/getting-started/typescript#foresightelementstate) information including settings, callback status, and metadata. A countdown timer appears for elements in their reactivation cooldown period (`reactivateAfter`), clicking this timer will instantly reactivate the element.

#### Log Tab

The Log tab displays real-time [events](https://foresightjs.com/docs/events) emitted by `ForesightJS`. You can see callback execution times, the full element's lifecycle and other system events. Events can be filtered through the devtools initialization configuration or in the control panel itself.

You can also print out the complete [`ForesightManager.instance.getManagerData`](https://foresightjs.com/docs/debugging/static-properties#foresightmanagerinstancegetmanagerdata) state without having to call it from your code.
