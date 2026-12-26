// Icon.jsx: the SVG icons of the app. Use it like this: <Icon name="refresh" />
// (the drawings of the tab bar are not here: they are images, in src/art/)
//
// The icons come from Iconsax, through SVG Repo, free to use (MIT License):
//   https://github.com/lusaxweb/iconsax
//   https://www.svgrepo.com/page/licensing/#MIT
// Each one has its page number: https://www.svgrepo.com/svg/<number>
//
// They are SVG drawings, 24 x 24 units, (0,0) = top left corner.
//   <path d="...">     a pen that draws: M = go to a point without drawing,
//                      L, H, V = straight line, C = curve, Z = back to the start
//   className="soft"   a lighter part of the drawing (see .icon in Styles.css)
//   className="dot"    a thicker line, so short that it looks like a dot
//
// To add one: copy only its <path> lines, and keep only the d="..." of each.

const drawings = {
  // Two arrows going round (svgrepo 498340)
  refresh: (
    <>
      {/* top arrow */}
      <path d="M2 12C2 6.48 6.44 2 12 2C18.67 2 22 7.56 22 7.56M22 7.56V2.56M22 7.56H17.56" />
      {/* bottom arrow */}
      <path className="soft" d="M21.89 12C21.89 17.52 17.41 22 11.89 22C6.37 22 3 16.44 3 16.44M3 16.44H7.52M3 16.44V21.44" />
    </>
  ),
};

export default function Icon({ name }) {
  return (
    <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
      {drawings[name]}
    </svg>
  );
}
