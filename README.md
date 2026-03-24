# Light Todo Mini Program

A simple native WeChat mini program for personal task tracking. It uses no backend and no build tools.

## Features

- Add a task
- Tap the check circle to toggle done state
- Filter by `All`, `Open`, and `Done`
- Rename a task
- Delete a task
- Clear all completed tasks
- Persist data with `wx.setStorageSync`

## Structure

```text
data/
|- app.js
|- app.json
|- app.wxss
|- project.config.json
|- sitemap.json
`- pages/
   `- index/
      |- index.js
      |- index.json
      |- index.wxml
      `- index.wxss
```

## Run

1. Open WeChat DevTools.
2. Choose `Import Project`.
3. Select this `data` folder as the project root.
4. For local preview, you can import it directly.
5. For real device preview, upload, or release, replace the `appid` in `project.config.json` with your own mini program AppID.

## Notes

- This is a native mini program, so Node.js and npm are not required.
- Data is stored in local WeChat storage on the current device.
- Good next steps are adding due dates and categories.
