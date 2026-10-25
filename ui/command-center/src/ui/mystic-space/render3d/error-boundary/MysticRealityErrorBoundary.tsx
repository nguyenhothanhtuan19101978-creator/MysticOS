import { Component } from "react";

import type { ReactNode } from "react";

interface Props {
  children: ReactNode;

  fallback?: ReactNode;
}

interface State {
  hasError: boolean;

  error?: Error;
}

export class MysticRealityErrorBoundary extends Component<Props, State> {
  state: State = {
    hasError: false,
  };

  static getDerivedStateFromError(error: Error) {
    return {
      hasError: true,

      error,
    };
  }

  componentDidCatch(
    error: Error,

    info: any,
  ) {
    console.error(
      "Mystic Reality Error Boundary Captured",

      error,

      info,
    );
  }

  render() {
    if (this.state.hasError) {
      return (
        this.props.fallback ?? (
          <div
            data-mystic-reality-error="true"

            style={{
              width: "100%",

              height: "100%",

              display: "flex",

              alignItems: "center",

              justifyContent: "center",
            }}
          >
            🏛 MysticOS Reality Recovery Mode
          </div>
        )
      );
    }

    return this.props.children;
  }
}
