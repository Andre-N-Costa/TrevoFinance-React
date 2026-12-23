// Icon.jsx: every icon of the app. Use it like this: <Icon name="clock" />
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
  // Calendar with a pencil (svgrepo 497818)
  calendar_edit: (
    <>
      {/* left ring */}
      <path d="M8 2V5" />
      {/* right ring */}
      <path d="M16 2V5" />
      {/* line under the top of the page */}
      <path className="soft" d="M3.5 9.08984H20.5" />
      {/* pencil */}
      <path d="M19.21 15.7698L15.6701 19.3098C15.5301 19.4498 15.4 19.7098 15.37 19.8998L15.18 21.2498C15.11 21.7398 15.45 22.0798 15.94 22.0098L17.29 21.8198C17.48 21.7898 17.75 21.6598 17.88 21.5198L21.4201 17.9798C22.0301 17.3698 22.3201 16.6598 21.4201 15.7598C20.5301 14.8698 19.82 15.1598 19.21 15.7698Z" />
      {/* line that separates the tip of the pencil */}
      <path d="M18.7002 16.2798C19.0002 17.3598 19.8402 18.1998 20.9202 18.4998" />
      {/* page, open at the corner where the pencil is */}
      <path d="M12 22H8C4.5 22 3 20 3 17V8.5C3 5.5 4.5 3.5 8 3.5H16C19.5 3.5 21 5.5 21 8.5V12" />
      {/* dot (a day) */}
      <path className="soft dot" d="M11.9955 13.7002H12.0045" />
      {/* dot (a day) */}
      <path className="soft dot" d="M8.29431 13.7002H8.30329" />
      {/* dot (a day) */}
      <path className="soft dot" d="M8.29492 16.7002H8.3039" />
    </>
  ),
  // Calendar with a magnifying glass (svgrepo 497820)
  calendar_search: (
    <>
      {/* left ring */}
      <path d="M8 2V5" />
      {/* right ring */}
      <path d="M16 2V5" />
      {/* glass */}
      <path d="M18.2 21.4C19.9673 21.4 21.4 19.9673 21.4 18.2C21.4 16.4327 19.9673 15 18.2 15C16.4327 15 15 16.4327 15 18.2C15 19.9673 16.4327 21.4 18.2 21.4Z" />
      {/* handle of the glass */}
      <path d="M22 22L21 21" />
      {/* line under the top of the page */}
      <path className="soft" d="M3.5 9.08984H20.5" />
      {/* page, open at the corner where the glass is */}
      <path d="M13.37 22H8C4.5 22 3 20 3 17V8.5C3 5.5 4.5 3.5 8 3.5H16C19.5 3.5 21 5.5 21 8.5V13" />
      {/* dot (a day) */}
      <path className="soft dot" d="M11.9955 13.7002H12.0045" />
      {/* dot (a day) */}
      <path className="soft dot" d="M8.29431 13.7002H8.30329" />
      {/* dot (a day) */}
      <path className="soft dot" d="M8.29492 16.7002H8.3039" />
    </>
  ),
  // Clock (svgrepo 497866)
  clock: (
    <>
      {/* circle */}
      <path d="M22 12C22 17.52 17.52 22 12 22C6.48 22 2 17.52 2 12C2 6.48 6.48 2 12 2C17.52 2 22 6.48 22 12Z" />
      {/* hands */}
      <path className="soft" d="M15.7099 15.1798L12.6099 13.3298C12.0699 13.0098 11.6299 12.2398 11.6299 11.6098V7.50977" />
    </>
  ),
  // Three squares, one after the other (svgrepo 498572)
  squares: (
    <>
      {/* bottom left square */}
      <path className="soft" d="M12 17V19.38C12 21.25 11.25 22 9.37 22H4.62C2.75 22 2 21.25 2 19.38V14.63C2 12.75 2.75 12 4.62 12H7V14.37C7 16.25 7.75 17 9.62 17H12Z" />
      {/* middle square */}
      <path d="M17 12V14.37C17 16.25 16.25 17 14.37 17H9.62C7.75 17 7 16.25 7 14.37V9.62C7 7.75 7.75 7 9.62 7H12V9.37C12 11.25 12.75 12 14.62 12H17Z" />
      {/* top right square */}
      <path d="M22 4.62V9.37C22 11.25 21.25 12 19.37 12H14.62C12.75 12 12 11.25 12 9.37V4.62C12 2.75 12.75 2 14.62 2H19.37C21.25 2 22 2.75 22 4.62Z" />
    </>
  ),
  // Gear (svgrepo 498397)
  setting: (
    <>
      {/* hole in the middle */}
      <path className="soft" d="M12 15C13.6569 15 15 13.6569 15 12C15 10.3431 13.6569 9 12 9C10.3431 9 9 10.3431 9 12C9 13.6569 10.3431 15 12 15Z" />
      {/* outside, with its teeth */}
      <path d="M2 12.8799V11.1199C2 10.0799 2.85 9.21994 3.9 9.21994C5.71 9.21994 6.45 7.93994 5.54 6.36994C5.02 5.46994 5.33 4.29994 6.24 3.77994L7.97 2.78994C8.76 2.31994 9.78 2.59994 10.25 3.38994L10.36 3.57994C11.26 5.14994 12.74 5.14994 13.65 3.57994L13.76 3.38994C14.23 2.59994 15.25 2.31994 16.04 2.78994L17.77 3.77994C18.68 4.29994 18.99 5.46994 18.47 6.36994C17.56 7.93994 18.3 9.21994 20.11 9.21994C21.15 9.21994 22.01 10.0699 22.01 11.1199V12.8799C22.01 13.9199 21.16 14.7799 20.11 14.7799C18.3 14.7799 17.56 16.0599 18.47 17.6299C18.99 18.5399 18.68 19.6999 17.77 20.2199L16.04 21.2099C15.25 21.6799 14.23 21.3999 13.76 20.6099L13.65 20.4199C12.75 18.8499 11.27 18.8499 10.36 20.4199L10.25 20.6099C9.78 21.3999 8.76 21.6799 7.97 21.2099L6.24 20.2199C5.33 19.6999 5.02 18.5299 5.54 17.6299C6.45 16.0599 5.71 14.7799 3.9 14.7799C2.85 14.7799 2 13.9199 2 12.8799Z" />
    </>
  ),
  // Folder (svgrepo 498011)
  folder: (
    <>
      {/* front of the folder */}
      <path d="M22 11V17C22 21 21 22 17 22H7C3 22 2 21 2 17V7C2 3 3 2 7 2H8.5C10 2 10.33 2.44 10.9 3.2L12.4 5.2C12.78 5.7 13 6 14 6H17C21 6 22 7 22 11Z" />
      {/* sheet of paper behind it */}
      <path className="soft" d="M8 2H17C19 2 20 3 20 5V6.38" />
    </>
  ),
  // Badge with an exclamation mark (svgrepo 498110)
  info: (
    <>
      {/* badge */}
      <path d="M10.7509 2.44982C11.4509 1.85982 12.5809 1.85982 13.2609 2.44982L14.8409 3.79982C15.1409 4.04982 15.7109 4.25982 16.1109 4.25982H17.8109C18.8709 4.25982 19.7409 5.12982 19.7409 6.18982V7.88982C19.7409 8.28982 19.9509 8.84982 20.2009 9.14982L21.5509 10.7298C22.1409 11.4298 22.1409 12.5598 21.5509 13.2398L20.2009 14.8198C19.9509 15.1198 19.7409 15.6798 19.7409 16.0798V17.7798C19.7409 18.8398 18.8709 19.7098 17.8109 19.7098H16.1109C15.7109 19.7098 15.1509 19.9198 14.8509 20.1698L13.2709 21.5198C12.5709 22.1098 11.4409 22.1098 10.7609 21.5198L9.18086 20.1698C8.88086 19.9198 8.31086 19.7098 7.92086 19.7098H6.17086C5.11086 19.7098 4.24086 18.8398 4.24086 17.7798V16.0698C4.24086 15.6798 4.04086 15.1098 3.79086 14.8198L2.44086 13.2298C1.86086 12.5398 1.86086 11.4198 2.44086 10.7298L3.79086 9.13982C4.04086 8.83982 4.24086 8.27982 4.24086 7.88982V6.19982C4.24086 5.13982 5.11086 4.26982 6.17086 4.26982H7.90086C8.30086 4.26982 8.86086 4.05982 9.16086 3.80982L10.7509 2.44982Z" />
      {/* line of the mark */}
      <path className="soft" d="M12 8.12988V12.9599" />
      {/* dot of the mark */}
      <path className="soft dot" d="M11.9941 16H12.0031" />
    </>
  ),
  // Coin with an arrow coming in (svgrepo 498220)
  money_receive: (
    <>
      {/* dollar sign: the S */}
      <path className="soft" d="M9.5 13.7502C9.5 14.7202 10.25 15.5002 11.17 15.5002H13.05C13.85 15.5002 14.5 14.8202 14.5 13.9702C14.5 13.0602 14.1 12.7302 13.51 12.5202L10.5 11.4702C9.91 11.2602 9.51001 10.9402 9.51001 10.0202C9.51001 9.18023 10.16 8.49023 10.96 8.49023H12.84C13.76 8.49023 14.51 9.27023 14.51 10.2402" />
      {/* dollar sign: the vertical line */}
      <path className="soft" d="M12 7.5V16.5" />
      {/* coin, open where the arrow is */}
      <path d="M22 12C22 17.52 17.52 22 12 22C6.48 22 2 17.52 2 12C2 6.48 6.48 2 12 2" />
      {/* arrow head */}
      <path d="M17 3V7H21" />
      {/* arrow line */}
      <path d="M22 2L17 7" />
    </>
  ),
  // Coin with an arrow going out (svgrepo 498223)
  money_send: (
    <>
      {/* dollar sign: the S */}
      <path className="soft" d="M9.5 13.7502C9.5 14.7202 10.25 15.5002 11.17 15.5002H13.05C13.85 15.5002 14.5 14.8202 14.5 13.9702C14.5 13.0602 14.1 12.7302 13.51 12.5202L10.5 11.4702C9.91 11.2602 9.51001 10.9402 9.51001 10.0202C9.51001 9.18023 10.16 8.49023 10.96 8.49023H12.84C13.76 8.49023 14.51 9.27023 14.51 10.2402" />
      {/* dollar sign: the vertical line */}
      <path className="soft" d="M12 7.5V16.5" />
      {/* coin, open where the arrow is */}
      <path d="M22 12C22 17.52 17.52 22 12 22C6.48 22 2 17.52 2 12C2 6.48 6.48 2 12 2" />
      {/* arrow head */}
      <path d="M22 6V2H18" />
      {/* arrow line */}
      <path d="M17 7L22 2" />
    </>
  ),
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
