import { Box, Button, Card, Typography } from "@mui/material";

interface IntroCardProps {
  introImageSrc: string;
  onStart: () => void;
}

export function IntroCard({ introImageSrc, onStart }: IntroCardProps) {
  return (
    <Card
      sx={{
        textAlign: "center",
        p: 3,
        borderRadius: 3,
        minHeight: 420,
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
      }}
    >
      <Box
        component="img"
        src={introImageSrc}
        alt="Intro"
        sx={{
          width: "100%",
          maxHeight: 700,
          objectFit: "cover",
          borderRadius: 2,
          mb: 2,
        }}
      />
      <Typography variant="h4" sx={{ mb: 1 }}>
        Välkommen till Little Shop of Horrors Predictor
      </Typography>

      <Typography variant="body1" sx={{ mb: 2 }}>
        Ange din gissning för varje fall och lås upp resultaten senare.
      </Typography>
      <Button size="large" variant="contained" onClick={onStart}>
        Starta
      </Button>
    </Card>
  );
}
