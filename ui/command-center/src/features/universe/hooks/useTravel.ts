export function useTravel() {
  function startTravel(action: () => void) {
    console.log("Starting travel...");

    // Thực hiện callback
    action();

    console.log("Travel completed.");
  }

  return {
    startTravel,
  };
}