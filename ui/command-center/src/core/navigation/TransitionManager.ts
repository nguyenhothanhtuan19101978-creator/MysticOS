export class TransitionManager {
  async transition(
    from: string,
    to: string,
    callback: () => void
  ) {
    console.log(`Transition: ${from} → ${to}`);

    // Giả lập thời gian chuyển cảnh
    await new Promise((resolve) => setTimeout(resolve, 250));

    callback();
  }
}

export const transitionManager = new TransitionManager();