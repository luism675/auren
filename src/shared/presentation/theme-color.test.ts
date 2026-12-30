import { describe, expect, it } from "vitest";
import { aclararParaOscuro, construirCssVariablesTema, contrasteHex } from "./theme-color";

const SUPERFICIE_OSCURA = "#252C29";

describe("tema oscuro de la marca", () => {
  it.each(["#0F3D2E", "#000000", "#1E3A8A", "#7F1D1D", "#FFFFFF", "#B7E35B"])(
    "deja %s legible sobre las superficies oscuras",
    (color) => {
      expect(contrasteHex(aclararParaOscuro(color), SUPERFICIE_OSCURA)).toBeGreaterThanOrEqual(4.5);
    },
  );

  it("respeta un color que ya es legible", () => {
    expect(aclararParaOscuro("#B7E35B")).toBe("#B7E35B");
  });

  it("conserva el color de marca original en claro y descarta valores inseguros", () => {
    expect(construirCssVariablesTema("#1e3a8a")).toContain(":root{--primary:#1E3A8A;");
    expect(construirCssVariablesTema("red;}</style>")).not.toContain("</style>");
  });
});
