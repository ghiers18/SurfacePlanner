import { Box } from "@mui/material";
import { Outlet } from "@tanstack/react-router";

const Root = () => {
  return (
    <Box
      sx={{
        backgroundColor: (theme) => theme.palette.background.default,
        color: (theme) => theme.palette.text.primary,
        minHeight: "100vh",
      }}>
      <Outlet />
    </Box>
  );
};

export default Root;
