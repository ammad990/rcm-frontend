class ColorObject {
  id?: number;
  hex_color?: string;
  label?: string;
  company_id?: number;
  order?: number;
  total_uses?: number | null = 0;
  readonly?: boolean = false;
}

class ColorPaletteObject {
  hex_color?: string;
  used?: boolean;
  label?: string;
}

export {ColorObject, ColorPaletteObject};
