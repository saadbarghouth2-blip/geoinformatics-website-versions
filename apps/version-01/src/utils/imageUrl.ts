// Importing these images through Vite makes them part of the production bundle.
// Wix can then deploy them alongside the generated JavaScript instead of relying
// on a separately hosted public directory.
const imageModules = import.meta.glob("../assets/images/*", {
  eager: true,
  import: "default",
  query: "?url",
}) as Record<string, string>;

const staticAssetModules = import.meta.glob("../assets/static/**/*", {
  eager: true,
  import: "default",
  query: "?url",
}) as Record<string, string>;

export function imageUrl(fileName: string): string {
  const image = imageModules[`../assets/images/${fileName}`];

  if (!image) {
    throw new Error(`Missing bundled image: ${fileName}`);
  }

  return image;
}

export function staticAssetUrl(publicPath: string): string {
  const relativePath = publicPath.replace(/^\/assets\//, "");
  const asset = staticAssetModules[`../assets/static/${relativePath}`];

  if (!asset) {
    throw new Error(`Missing bundled static asset: ${publicPath}`);
  }

  return asset;
}
