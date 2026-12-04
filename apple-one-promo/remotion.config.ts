import { Config } from "@remotion/cli/config";

Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
Config.setDelayRenderTimeoutInMilliseconds(180000); // CameraMotionBlur + filtros SVG son pesados sin GPU
// Si Remotion no puede descargar su Chrome (red restringida), apunta a uno local:
//   BROWSER_EXECUTABLE=/ruta/a/chrome npm run render
if (process.env.BROWSER_EXECUTABLE) {
  Config.setBrowserExecutable(process.env.BROWSER_EXECUTABLE);
}
