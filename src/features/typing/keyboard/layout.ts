/** US QWERTY. `id` is the character typed without Shift. */
export type Key = {
  id: string;
  label: string;
  /** Character typed with Shift. */
  shifted?: string;
  /** Width in px. Keys without one fill the rest of the row. */
  width?: number;
};

const KEY_WIDTH = 44;

function characters(plain: string, shifted: string): Key[] {
  return [...plain].map((char, i) => ({
    id: char,
    label: char.toUpperCase(),
    shifted: shifted[i],
    width: KEY_WIDTH,
  }));
}

export const ROWS: readonly (readonly Key[])[] = [
  [
    ...characters("`1234567890-=", "~!@#$%^&*()_+"),
    { id: "backspace", label: "⌫" },
  ],
  [
    { id: "tab", label: "tab", width: 66 },
    ...characters("qwertyuiop[]", "QWERTYUIOP{}"),
    { id: "\\", label: "\\", shifted: "|" },
  ],
  [
    { id: "caps", label: "caps", width: 80 },
    ...characters("asdfghjkl;'", 'ASDFGHJKL:"'),
    { id: "enter", label: "enter" },
  ],
  [
    { id: "shift-left", label: "shift", width: 104 },
    ...characters("zxcvbnm,./", "ZXCVBNM<>?"),
    { id: "shift-right", label: "shift" },
  ],
  [{ id: "space", label: "space", width: 300 }],
];

const LEFT_HAND = "`12345qwertasdfgzxcvb";

/** The keys needed to type a character, including the opposite Shift. */
export function keysForChar(char: string): string[] {
  if (char === " ") return ["space"];

  for (const key of ROWS.flat()) {
    if (key.id === char) return [key.id];
    if (key.shifted === char) {
      const shift = LEFT_HAND.includes(key.id) ? "shift-right" : "shift-left";
      return [key.id, shift];
    }
  }
  return [];
}
