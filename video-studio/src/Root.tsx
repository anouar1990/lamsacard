import React from "react";
import { Composition } from "remotion";
import { LamsaExplainer } from "./LamsaExplainer";

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="LamsaExplainer"
      component={LamsaExplainer}
      durationInFrames={450}
      fps={30}
      width={1280}
      height={720}
    />
  );
};
