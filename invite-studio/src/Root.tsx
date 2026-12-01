import React from "react";
import { Composition, Folder } from "remotion";
import { birthdaySchema, modernWeddingSchema, traditionalWeddingSchema } from "./schemas";
import { FPS, HEIGHT, WIDTH } from "./timeline";
import { birthdayDefaults, modernDefaults, traditionalDefaults } from "./defaults";
import { TraditionalWedding, TraditionalWeddingThumbnail, traditionalTimeline } from "./templates/TraditionalWedding";
import { ModernWedding, ModernWeddingThumbnail, modernTimeline } from "./templates/ModernWedding";
import { Birthday, BirthdayThumbnail, birthdayTimeline } from "./templates/Birthday";
import "./fonts";

const THUMB = { width: 1080, height: 1080, fps: FPS, durationInFrames: 90 };

export const RemotionRoot: React.FC = () => (
  <>
    <Folder name="Videos">
      <Composition
        id="TraditionalWedding"
        component={TraditionalWedding}
        schema={traditionalWeddingSchema}
        defaultProps={traditionalDefaults}
        width={WIDTH}
        height={HEIGHT}
        fps={FPS}
        durationInFrames={1}
        calculateMetadata={({ props }) => ({ durationInFrames: traditionalTimeline(props).total })}
      />
      <Composition
        id="ModernWedding"
        component={ModernWedding}
        schema={modernWeddingSchema}
        defaultProps={modernDefaults}
        width={WIDTH}
        height={HEIGHT}
        fps={FPS}
        durationInFrames={1}
        calculateMetadata={({ props }) => ({ durationInFrames: modernTimeline(props).total })}
      />
      <Composition
        id="Birthday"
        component={Birthday}
        schema={birthdaySchema}
        defaultProps={birthdayDefaults}
        width={WIDTH}
        height={HEIGHT}
        fps={FPS}
        durationInFrames={1}
        calculateMetadata={({ props }) => ({ durationInFrames: birthdayTimeline(props).total })}
      />
    </Folder>
    <Folder name="Thumbnails">
      <Composition id="TraditionalWeddingThumbnail" component={TraditionalWeddingThumbnail} schema={traditionalWeddingSchema} defaultProps={traditionalDefaults} {...THUMB} />
      <Composition id="ModernWeddingThumbnail" component={ModernWeddingThumbnail} schema={modernWeddingSchema} defaultProps={modernDefaults} {...THUMB} />
      <Composition id="BirthdayThumbnail" component={BirthdayThumbnail} schema={birthdaySchema} defaultProps={birthdayDefaults} {...THUMB} />
    </Folder>
  </>
);
