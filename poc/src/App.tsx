import { CssBaseline } from "@mui/material";
import { StyledEngineProvider, ThemeProvider } from "@mui/material/styles";
import { RouterProvider } from "@tanstack/react-router";
import { ToastContainer } from "react-toastify";

import { router } from "./routing/router";
import { theme } from "./theme/theme";

import "react-toastify/dist/ReactToastify.css";

function App() {
  return (
    <ThemeProvider theme={theme()}>
      <CssBaseline />
      <StyledEngineProvider injectFirst>
        <RouterProvider router={router} />
        <ToastContainer theme="dark" position="bottom-center" />
      </StyledEngineProvider>
    </ThemeProvider>
  );
}

export default App;
