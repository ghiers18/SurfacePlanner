import type { FormEvent } from "react";

import { Box } from "@mui/material";

import { ZIP_FORM } from "../../constants/coatCheckCopy";
import { AccentButton, DarkInput } from "../../styles/ComponentStyles";


interface ZipFormProps {
  value: string;
  onChange: (zip: string) => void;
  onSubmit: () => void;
  loading: boolean;
  /** Error copy shown under the field. */
  error?: string | null;
}

const ZipForm = ({ value, onChange, onSubmit, loading, error }: ZipFormProps) => {
  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!loading) onSubmit();
  };

  return (
    <Box
      component="form"
      onSubmit={handleSubmit}
      noValidate
      sx={{ display: "flex", gap: 1.5, flexWrap: "wrap", maxWidth: 480 }}>
      <DarkInput
        value={value}
        onChange={(e) => onChange(e.target.value.replace(/\D/g, "").slice(0, 5))}
        placeholder={ZIP_FORM.placeholder}
        error={Boolean(error)}
        helperText={error ?? undefined}
        slotProps={{
          htmlInput: {
            inputMode: "numeric",
            maxLength: 5,
            pattern: "\\d{5}",
            autoComplete: "postal-code",
            "aria-label": ZIP_FORM.label,
          },
        }}
        sx={{ flex: "1 1 180px" }}
      />
      <AccentButton type="submit" disabled={loading} sx={{ flex: "0 0 auto", minHeight: 56 }}>
        {loading ? ZIP_FORM.loading : ZIP_FORM.button}
      </AccentButton>
    </Box>
  );
};

export default ZipForm;
