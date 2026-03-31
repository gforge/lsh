import { Slider } from "@mui/material";
import SentimentVeryDissatisfiedIcon from "@mui/icons-material/SentimentVeryDissatisfied";
import SentimentSatisfiedIcon from "@mui/icons-material/SentimentSatisfied";
import SentimentVerySatisfiedIcon from "@mui/icons-material/SentimentVerySatisfied";

type InputSliderProps = {
  value?: number;
  onChange: (v: number) => void;
  disabled?: boolean;
};

export function InputSlider({ value, onChange, disabled }: InputSliderProps) {
  return (
    <Slider
      value={typeof value === "number" ? value : 50}
      min={0}
      max={100}
      step={1}
      onChange={(_, v) => onChange(v as number)}
      aria-label="Probability"
      disabled={disabled}
      sx={{ color: "#3fa34d" }}
      marks={[
        { value: 0, label: "0" },
        { value: 50, label: "50" },
        { value: 100, label: "100" },
      ]}
    />
  );
}

export function GuessStatusIcon({ value }: { value?: number }) {
  if (value === undefined) {
    return <SentimentSatisfiedIcon sx={{ color: "#aac8a4" }} />;
  }
  if (value <= 33) {
    return <SentimentVeryDissatisfiedIcon sx={{ color: "#d32f2f" }} />;
  }
  if (value <= 66) {
    return <SentimentSatisfiedIcon sx={{ color: "#f2c94c" }} />;
  }
  return <SentimentVerySatisfiedIcon sx={{ color: "#3fa34d" }} />;
}
