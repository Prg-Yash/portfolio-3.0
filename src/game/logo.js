export function drawLogo(canvas) {
  // Hand-built block lettering with stepped highlights and a deep offset edge.
  const glyphs = {
    Y: [
      "1100011",
      "1100011",
      "1100011",
      "0110110",
      "0011100",
      "0011100",
      "0011100",
      "0011100",
      "0011100",
    ],
    A: [
      "0111110",
      "1111111",
      "1100011",
      "1100011",
      "1111111",
      "1111111",
      "1100011",
      "1100011",
      "1100011",
    ],
    S: [
      "0111111",
      "1111111",
      "1100000",
      "1111110",
      "0111111",
      "0000011",
      "0000011",
      "1111111",
      "1111110",
    ],
    H: [
      "1100011",
      "1100011",
      "1100011",
      "1111111",
      "1111111",
      "1100011",
      "1100011",
      "1100011",
      "1100011",
    ],
    N: [
      "1100011",
      "1110011",
      "1110011",
      "1111011",
      "1101111",
      "1101111",
      "1100111",
      "1100111",
      "1100011",
    ],
    I: ["1111", "1111", "0110", "0110", "0110", "0110", "0110", "1111", "1111"],
    M: [
      "110000011",
      "111000111",
      "111101111",
      "110111011",
      "110010011",
      "110000011",
      "110000011",
      "110000011",
      "110000011",
    ],
    E: [
      "111111",
      "111111",
      "110000",
      "111110",
      "111110",
      "110000",
      "110000",
      "111111",
      "111111",
    ],
  };
  const ctx = canvas.getContext("2d");
  const dots = [];
  let px = 0;
  for (const letter of "YASH NIMSE") {
    if (letter === " ") {
      px += 17;
      continue;
    }
    let rows = glyphs[letter];
    rows.forEach((row, y) =>
      [...row].forEach((v, x) => {
        if (v === "1") dots.push([px + x * 4, y * 4 + 5]);
      }),
    );
    px += rows[0].length * 4 + 5;
  }
  canvas.width = px + 57;
  canvas.height = 56;
  ctx.translate(31, 0);
  for (let [c, d, b] of [
    ["#24142c", 7, 3],
    ["#28162e", 0, 3],
    ["#743541", 5, 1],
    ["#c26846", 3, 1],
    ["#ffce83", 1, 0],
    ["#fff3cc", 0, 0],
  ]) {
    ctx.fillStyle = c;
    for (let [x, y] of dots)
      ctx.fillRect(x - b, y + d - b, 4 + 2 * b, 4 + 2 * b);
  }
  for (let [x, y] of dots) {
    ctx.fillStyle = y < 14 ? "#fffbe6" : y < 31 ? "#fff1c9" : "#ffdf9b";
    ctx.fillRect(x, y, 4, 4);
  }
  for (const [x, y] of [
    [-17, 22],
    [px + 11, 22],
  ]) {
    for (let i = -8; i <= 8; i++) {
      let b = Math.abs(i) < 2 ? 7 : Math.abs(i) < 4 ? 3 : 1;
      ctx.fillStyle = "#482338";
      ctx.fillRect(x - b - 1, y + i, 2 * b + 2, 3);
    }
    for (let i = -7; i <= 7; i++) {
      let b = Math.abs(i) < 2 ? 6 : Math.abs(i) < 4 ? 2 : 1;
      ctx.fillStyle = i > 0 ? "#ffab32" : "#fff180";
      ctx.fillRect(x - b, y + i, 2 * b, 1);
    }
  }
}
