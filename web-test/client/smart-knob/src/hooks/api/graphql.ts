/* eslint-disable */
import { TypedDocumentNode as DocumentNode } from '@graphql-typed-document-node/core';
export type Maybe<T> = T | null;
export type InputMaybe<T> = Maybe<T>;
export type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
export type MakeOptional<T, K extends keyof T> = Omit<T, K> & { [SubKey in K]?: Maybe<T[SubKey]> };
export type MakeMaybe<T, K extends keyof T> = Omit<T, K> & { [SubKey in K]: Maybe<T[SubKey]> };
export type MakeEmpty<T extends { [key: string]: unknown }, K extends keyof T> = { [_ in K]?: never };
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
/** All built-in and custom scalars, mapped to their actual values */
export type Scalars = {
  ID: { input: string; output: string; }
  String: { input: string; output: string; }
  Boolean: { input: boolean; output: boolean; }
  Int: { input: number; output: number; }
  Float: { input: number; output: number; }
  Color: { input: any; output: any; }
  Date: { input: any; output: any; }
  DateTime: { input: any; output: any; }
  Domain: { input: any; output: any; }
  Email: { input: any; output: any; }
  ExpiryMonth: { input: any; output: any; }
  ExpiryYear: { input: any; output: any; }
  JSON: { input: any; output: any; }
  JSONObject: { input: any; output: any; }
  JWT: { input: any; output: any; }
  Password: { input: any; output: any; }
  Phone: { input: any; output: any; }
  Point: { input: any; output: any; }
  Time: { input: any; output: any; }
  URI: { input: any; output: any; }
  Upload: { input: any; output: any; }
};

/** Angle change event from SmartKnob */
export type AngleChangeEvent = Event & {
  __typename?: 'AngleChangeEvent';
  /** Current angle in degrees */
  angle: Scalars['Float']['output'];
  /** Angle past the current item */
  anglePastItem: Scalars['Float']['output'];
  /** Current haptics config ID */
  configId: Scalars['String']['output'];
  /** Device ID that generated the event */
  deviceId: Scalars['String']['output'];
  /** Event type identifier */
  eventType: Scalars['Int']['output'];
  /** Global angle (multi-rotation) in degrees */
  globalAngle: Scalars['Float']['output'];
  /** The Event's ID */
  id: Scalars['ID']['output'];
  /** Current item index (detent/snap/end stop) */
  itemIndex: Scalars['Int']['output'];
  /** Previous item index */
  prevItemIndex: Scalars['Int']['output'];
  /** Rotation direction (-1 for CCW, 1 for CW) */
  rotationDirection: Scalars['Int']['output'];
  /** Event timestamp */
  timestamp: Scalars['DateTime']['output'];
  /** Event type for filtering */
  type: EventType;
};

export enum ApiScalarDataTypeEnum {
  /** Boolean */
  Boolean = 'BOOLEAN',
  /** Color */
  Color = 'COLOR',
  /** Date */
  Date = 'DATE',
  /** Date Time */
  DateTime = 'DATE_TIME',
  /** Double */
  Double = 'DOUBLE',
  /** Email */
  Email = 'EMAIL',
  /** Float */
  Float = 'FLOAT',
  /** Hyper Text */
  Hypertext = 'HYPERTEXT',
  /** Integer */
  Int = 'INT',
  /** Month */
  Month = 'MONTH',
  /** Phone */
  Phone = 'PHONE',
  /** String */
  String = 'STRING',
  /** Text */
  Text = 'TEXT',
  /** Time */
  Time = 'TIME',
  /** Link */
  Uri = 'URI',
  /** Week */
  Week = 'WEEK',
  /** Year */
  Year = 'YEAR'
}

export enum CalibrationStatus {
  /** Calibration completed successfully */
  Calibrated = 'CALIBRATED',
  /** Calibration in progress */
  Calibrating = 'CALIBRATING',
  /** Calibration failed */
  Failed = 'FAILED',
  /** Not calibrated */
  NotCalibrated = 'NOT_CALIBRATED'
}

/** Chronological Period Type */
export enum ChronologicalPeriodTypeEnum {
  /** Daily */
  Daily = 'DAILY',
  /** Monthly */
  Monthly = 'MONTHLY',
  /** Weekly */
  Weekly = 'WEEKLY',
  /** Yearly */
  Yearly = 'YEARLY'
}

/** Chronological Unit Type */
export enum ChronologicalUnitTypeEnum {
  /** Day(s) */
  Day = 'DAY',
  /** Hour(s) */
  Hour = 'HOUR',
  /** Minute(s) */
  Minute = 'MINUTE',
  /** Month(s) */
  Month = 'MONTH',
  /** Week(s) */
  Week = 'WEEK',
  /** Year(s) */
  Year = 'YEAR'
}

export type ClientInterface = {
  __typename?: 'ClientInterface';
  kind: Scalars['String']['output'];
  name: Scalars['String']['output'];
  possibleTypes?: Maybe<Array<Maybe<ClientInterfaceType>>>;
};

export type ClientInterfaceType = {
  __typename?: 'ClientInterfaceType';
  name: Scalars['String']['output'];
};

/** Represents a Config in the system */
export type Config = {
  /** Configuration description */
  description?: Maybe<Scalars['String']['output']>;
  /** Whether this config is currently active */
  isActive: Scalars['Boolean']['output'];
  /** Configuration name */
  name: Scalars['String']['output'];
};

/** Detent reached event from SmartKnob */
export type DetentReachedEvent = Event & {
  __typename?: 'DetentReachedEvent';
  /** Current angle in degrees */
  angle: Scalars['Float']['output'];
  /** Angle past the current detent */
  anglePastItem: Scalars['Float']['output'];
  /** Current haptics config ID */
  configId: Scalars['String']['output'];
  /** Device ID that generated the event */
  deviceId: Scalars['String']['output'];
  /** Global angle (multi-rotation) in degrees */
  globalAngle: Scalars['Float']['output'];
  /** The Event's ID */
  id: Scalars['ID']['output'];
  /** Current detent index */
  itemIndex: Scalars['Int']['output'];
  /** Previous detent index */
  prevItemIndex: Scalars['Int']['output'];
  /** Rotation direction (-1 for CCW, 1 for CW) */
  rotationDirection: Scalars['Int']['output'];
  /** Event timestamp */
  timestamp: Scalars['DateTime']['output'];
  /** Event type for filtering */
  type: EventType;
};

/** End stop reached event from SmartKnob */
export type EndStopReachedEvent = Event & {
  __typename?: 'EndStopReachedEvent';
  /** Current angle in degrees */
  angle: Scalars['Float']['output'];
  /** Angle past the current end stop */
  anglePastItem: Scalars['Float']['output'];
  /** Current haptics config ID */
  configId: Scalars['String']['output'];
  /** Device ID that generated the event */
  deviceId: Scalars['String']['output'];
  /** Global angle (multi-rotation) in degrees */
  globalAngle: Scalars['Float']['output'];
  /** The Event's ID */
  id: Scalars['ID']['output'];
  /** Current end stop index */
  itemIndex: Scalars['Int']['output'];
  /** Previous end stop index */
  prevItemIndex: Scalars['Int']['output'];
  /** Rotation direction (-1 for CCW, 1 for CW) */
  rotationDirection: Scalars['Int']['output'];
  /** Event timestamp */
  timestamp: Scalars['DateTime']['output'];
  /** Event type for filtering */
  type: EventType;
};

export type EnumDescription = {
  __typename?: 'EnumDescription';
  description: Scalars['String']['output'];
  name: Scalars['String']['output'];
  values?: Maybe<Array<Maybe<EnumValue>>>;
};

export type EnumValue = {
  __typename?: 'EnumValue';
  title: Scalars['String']['output'];
  value: Scalars['String']['output'];
};

/** Represents a Event in the system */
export type Event = {
  /** Device ID that generated the event */
  deviceId: Scalars['String']['output'];
  /** The Event's ID */
  id: Scalars['ID']['output'];
  /** Event timestamp */
  timestamp: Scalars['DateTime']['output'];
};

/** Event types for filtering subscriptions */
export enum EventType {
  /** Angle change events */
  AngleChange = 'ANGLE_CHANGE',
  /** Detent reached events */
  DetentReached = 'DETENT_REACHED',
  /** End stop reached events */
  EndStopReached = 'END_STOP_REACHED',
  /** Haptic events (tick, double tick, etc.) */
  Haptic = 'HAPTIC',
  /** Light events (flash, color change, etc.) */
  Light = 'LIGHT',
  /** Motor calibration events */
  MotorCalibration = 'MOTOR_CALIBRATION',
  /** Sensor test events */
  SensorTest = 'SENSOR_TEST',
  /** Snap point reached events */
  SnapPointReached = 'SNAP_POINT_REACHED',
  /** System startup events */
  SystemStartup = 'SYSTEM_STARTUP',
  /** Temperature change events */
  Temperature = 'TEMPERATURE',
  /** TMC status events */
  TmcStatus = 'TMC_STATUS'
}

/** Input for haptic events */
export type HapticEventInput = {
  /** Event type (0=tick, 1=double tick, 2=long press, etc.) */
  eventType: Scalars['Int']['input'];
  /** Haptic intensity (0.0 - 1.0) */
  intensity: Scalars['Float']['input'];
};

/** Represents a HapticsConfig in the system */
export type HapticsConfig = Config & {
  __typename?: 'HapticsConfig';
  /** Starting angle in degrees */
  angle: Scalars['Float']['output'];
  /** Configuration description */
  description?: Maybe<Scalars['String']['output']>;
  /** Number of detents */
  detentCount?: Maybe<Scalars['Int']['output']>;
  /** First end stop angle in degrees */
  firstEndStop?: Maybe<Scalars['Float']['output']>;
  /** Additional revolutions for global angle tracking */
  globalAngleRevolutionsOffset?: Maybe<Scalars['Int']['output']>;
  /** Whether this config is currently active */
  isActive: Scalars['Boolean']['output'];
  /** Configuration name */
  name: Scalars['String']['output'];
  /** Second end stop angle in degrees */
  secondEndStop?: Maybe<Scalars['Float']['output']>;
  /** Enable snap-to-detent behavior */
  snapDetents?: Maybe<Scalars['Boolean']['output']>;
  /** Haptic strength multiplier */
  strength?: Maybe<Scalars['Float']['output']>;
};

export type HapticsConfigInput = {
  /** Starting angle in degrees */
  angle: Scalars['Float']['input'];
  /** Number of detents */
  detentCount?: InputMaybe<Scalars['Int']['input']>;
  /** First end stop angle in degrees */
  firstEndStop?: InputMaybe<Scalars['Float']['input']>;
  /** Additional revolutions for global angle tracking */
  globalAngleRevolutionsOffset?: InputMaybe<Scalars['Int']['input']>;
  /** Second end stop angle in degrees */
  secondEndStop?: InputMaybe<Scalars['Float']['input']>;
  /** Enable snap-to-detent behavior */
  snapDetents?: InputMaybe<Scalars['Boolean']['input']>;
  /** Haptic strength multiplier */
  strength?: InputMaybe<Scalars['Float']['input']>;
};

/** Haptics configuration applied event from SmartKnob */
export type HapticsConfiguredEvent = Event & {
  __typename?: 'HapticsConfiguredEvent';
  /** Starting angle */
  angle: Scalars['Float']['output'];
  /** Configuration identifier */
  configId: Scalars['String']['output'];
  /** Number of detents */
  detentCount: Scalars['Int']['output'];
  /** Device ID that generated the event */
  deviceId: Scalars['String']['output'];
  /** First end stop angle (if set) */
  firstEndStop?: Maybe<Scalars['Float']['output']>;
  /** The Event's ID */
  id: Scalars['ID']['output'];
  /** Second end stop angle (if set) */
  secondEndStop?: Maybe<Scalars['Float']['output']>;
  /** Snap detents enabled */
  snapDetents: Scalars['Boolean']['output'];
  /** Haptic strength */
  strength: Scalars['Float']['output'];
  /** Event timestamp */
  timestamp: Scalars['DateTime']['output'];
  /** Event type for filtering */
  type: EventType;
};

/** Input for light events */
export type LightEventInput = {
  /** Blue component (0-255) */
  colorBlue: Scalars['Int']['input'];
  /** Green component (0-255) */
  colorGreen: Scalars['Int']['input'];
  /** Red component (0-255) */
  colorRed: Scalars['Int']['input'];
  /** Flash duration in milliseconds */
  durationMs: Scalars['Int']['input'];
};

/** Represents a LightingConfig in the system */
export type LightingConfig = Config & {
  __typename?: 'LightingConfig';
  /** Animation speed (0-100) */
  animationSpeed: Scalars['Int']['output'];
  /** Blue component (0-255) */
  blue: Scalars['Int']['output'];
  /** Brightness level (0-255) */
  brightness: Scalars['Int']['output'];
  /** Configuration description */
  description?: Maybe<Scalars['String']['output']>;
  /** Green component (0-255) */
  green: Scalars['Int']['output'];
  /** Whether this config is currently active */
  isActive: Scalars['Boolean']['output'];
  /** Lighting mode (0=off, 1=solid, 2=breathing, 3=rainbow, etc.) */
  mode: Scalars['Int']['output'];
  /** Configuration name */
  name: Scalars['String']['output'];
  /** Red component (0-255) */
  red: Scalars['Int']['output'];
};

export type LightingConfigInput = {
  /** Animation speed (0-100) */
  animationSpeed: Scalars['Int']['input'];
  /** Blue component (0-255) */
  blue: Scalars['Int']['input'];
  /** Brightness level (0-255) */
  brightness: Scalars['Int']['input'];
  /** Green component (0-255) */
  green: Scalars['Int']['input'];
  /** Lighting mode (0=off, 1=solid, 2=breathing, 3=rainbow, etc.) */
  mode: Scalars['Int']['input'];
  /** Red component (0-255) */
  red: Scalars['Int']['input'];
};

/** Month Weeks */
export enum MonthWeekEnum {
  /** 1st */
  First = 'FIRST',
  /** 4th */
  Fourth = 'FOURTH',
  /** 2nd */
  Second = 'SECOND',
  /** 3rd */
  Third = 'THIRD'
}

/** Motor calibration completed event from SmartKnob */
export type MotorCalibrationCompletedEvent = Event & {
  __typename?: 'MotorCalibrationCompletedEvent';
  /** Current haptics config ID */
  configId: Scalars['String']['output'];
  /** Device ID that generated the event */
  deviceId: Scalars['String']['output'];
  /** Motor direction */
  directionCw: Scalars['Boolean']['output'];
  /** Error message if failed */
  errorMessage?: Maybe<Scalars['String']['output']>;
  /** The Event's ID */
  id: Scalars['ID']['output'];
  /** Number of pole pairs */
  polePairs: Scalars['Int']['output'];
  /** Calibration success/failure */
  success: Scalars['Boolean']['output'];
  /** Event timestamp */
  timestamp: Scalars['DateTime']['output'];
  /** Event type for filtering */
  type: EventType;
  /** Calibrated offset value */
  zeroElectricalOffset: Scalars['Float']['output'];
};

/** Motor calibration event from SmartKnob */
export type MotorCalibrationEvent = Event & {
  __typename?: 'MotorCalibrationEvent';
  /** Device ID that generated the event */
  deviceId: Scalars['String']['output'];
  /** Error message if calibration failed */
  errorMessage?: Maybe<Scalars['String']['output']>;
  /** The Event's ID */
  id: Scalars['ID']['output'];
  /** Calibration progress (0-100) */
  progress: Scalars['Int']['output'];
  /** Calibration state */
  state: Scalars['Int']['output'];
  /** Event timestamp */
  timestamp: Scalars['DateTime']['output'];
  /** Event type for filtering */
  type: EventType;
};

/** Motor calibration started event from SmartKnob */
export type MotorCalibrationStartedEvent = Event & {
  __typename?: 'MotorCalibrationStartedEvent';
  /** Current haptics config ID */
  configId: Scalars['String']['output'];
  /** Device ID that generated the event */
  deviceId: Scalars['String']['output'];
  /** The Event's ID */
  id: Scalars['ID']['output'];
  /** Event timestamp */
  timestamp: Scalars['DateTime']['output'];
  /** Event type for filtering */
  type: EventType;
};

/** Represents a MotorConfig in the system */
export type MotorConfig = Config & {
  __typename?: 'MotorConfig';
  /** Motor calibration status */
  calibrationStatus: CalibrationStatus;
  /** Configuration description */
  description?: Maybe<Scalars['String']['output']>;
  /** Motor enable/disable state */
  enabled: Scalars['Boolean']['output'];
  /** Whether this config is currently active */
  isActive: Scalars['Boolean']['output'];
  /** Maximum torque limit */
  maxTorque: Scalars['Float']['output'];
  /** Configuration name */
  name: Scalars['String']['output'];
  /** PID controller gains */
  pidGains?: Maybe<PidGains>;
  /** Velocity limit for motion control */
  velocityLimit: Scalars['Float']['output'];
};

export type MotorConfigInput = {
  /** Motor enable/disable state */
  enabled: Scalars['Boolean']['input'];
  /** Maximum torque limit */
  maxTorque: Scalars['Float']['input'];
  /** PID controller gains */
  pidGains?: InputMaybe<PidGainsInput>;
  /** Velocity limit for motion control */
  velocityLimit: Scalars['Float']['input'];
};

export type Mutation = {
  __typename?: 'Mutation';
  /** Connect to SmartKnob device */
  connectSmartKnob: SmartKnobResponse;
  /** Disconnect from SmartKnob device */
  disconnectSmartKnob: SmartKnobResponse;
  /** Get device information */
  getDeviceInfo: SmartKnobResponse;
  /** Reset SmartKnob device */
  resetSmartKnob: SmartKnobResponse;
  /** Send haptic event to SmartKnob device */
  sendHapticEvent: SmartKnobResponse;
  /** Send haptics configuration to SmartKnob device */
  sendHapticsConfig: Scalars['Boolean']['output'];
  /** Send light event to SmartKnob device */
  sendLightEvent: SmartKnobResponse;
  /** Send lighting configuration to SmartKnob device */
  sendLightingConfig: Scalars['Boolean']['output'];
  /** Send motor configuration to SmartKnob device */
  sendMotorConfig: Scalars['Boolean']['output'];
  /** Send temperature configuration to SmartKnob device */
  sendTemperatureConfig: Scalars['Boolean']['output'];
  /** Enable/disable SmartKnob motor */
  setMotorEnabled: SmartKnobResponse;
  /** Set motor torque limit */
  setMotorTorqueLimit: SmartKnobResponse;
  /** Start motor calibration */
  startMotorCalibration: Scalars['Boolean']['output'];
  /** Start sensor test */
  startSensorTest: SmartKnobResponse;
};


export type MutationConnectSmartKnobArgs = {
  baudRate?: InputMaybe<Scalars['Int']['input']>;
  deviceId: Scalars['String']['input'];
  port: Scalars['String']['input'];
};


export type MutationDisconnectSmartKnobArgs = {
  deviceId: Scalars['String']['input'];
};


export type MutationGetDeviceInfoArgs = {
  deviceId: Scalars['String']['input'];
};


export type MutationResetSmartKnobArgs = {
  deviceId: Scalars['String']['input'];
};


export type MutationSendHapticEventArgs = {
  deviceId: Scalars['String']['input'];
  event: HapticEventInput;
};


export type MutationSendHapticsConfigArgs = {
  config: HapticsConfigInput;
};


export type MutationSendLightEventArgs = {
  deviceId: Scalars['String']['input'];
  event: LightEventInput;
};


export type MutationSendLightingConfigArgs = {
  config: LightingConfigInput;
};


export type MutationSendMotorConfigArgs = {
  config: MotorConfigInput;
};


export type MutationSendTemperatureConfigArgs = {
  config: TemperatureConfigInput;
};


export type MutationSetMotorEnabledArgs = {
  deviceId: Scalars['String']['input'];
  enabled: Scalars['Boolean']['input'];
};


export type MutationSetMotorTorqueLimitArgs = {
  deviceId: Scalars['String']['input'];
  maxTorque: Scalars['Float']['input'];
};


export type MutationStartSensorTestArgs = {
  deviceId: Scalars['String']['input'];
};

export enum OrderDirectionEnum {
  /** Order Ascending */
  Asc = 'ASC',
  /** Order Descending */
  Desc = 'DESC'
}

export type PidGains = {
  __typename?: 'PIDGains';
  /** Derivative gain */
  kd: Scalars['Float']['output'];
  /** Integral gain */
  ki: Scalars['Float']['output'];
  /** Proportional gain */
  kp: Scalars['Float']['output'];
};

export type PidGainsInput = {
  /** Derivative gain */
  kd: Scalars['Float']['input'];
  /** Integral gain */
  ki: Scalars['Float']['input'];
  /** Proportional gain */
  kp: Scalars['Float']['input'];
};

export type Query = {
  __typename?: 'Query';
  /** Get current haptics configuration */
  currentHapticsConfig?: Maybe<HapticsConfig>;
  /** Get current lighting configuration */
  currentLightingConfig?: Maybe<LightingConfig>;
  /** Get current motor configuration */
  currentMotorConfig?: Maybe<MotorConfig>;
  /** Get current temperature configuration */
  currentTemperatureConfig?: Maybe<TemperatureConfig>;
  getDetailedInputObjectConfig?: Maybe<Scalars['JSON']['output']>;
  getEnum?: Maybe<EnumDescription>;
  getEnums?: Maybe<Array<Maybe<EnumDescription>>>;
  getInputObjectConfig?: Maybe<Scalars['JSON']['output']>;
  getInterfaceTypes?: Maybe<Array<Maybe<ClientInterface>>>;
  /** Get current SmartKnob device status */
  smartKnobStatus: SmartKnobStatus;
};


export type QueryCurrentHapticsConfigArgs = {
  deviceId?: InputMaybe<Scalars['String']['input']>;
};


export type QueryCurrentLightingConfigArgs = {
  deviceId?: InputMaybe<Scalars['String']['input']>;
};


export type QueryCurrentMotorConfigArgs = {
  deviceId?: InputMaybe<Scalars['String']['input']>;
};


export type QueryCurrentTemperatureConfigArgs = {
  deviceId?: InputMaybe<Scalars['String']['input']>;
};


export type QueryGetDetailedInputObjectConfigArgs = {
  name: Scalars['String']['input'];
};


export type QueryGetEnumArgs = {
  enum: Scalars['String']['input'];
};


export type QueryGetEnumsArgs = {
  enums: Array<InputMaybe<Scalars['String']['input']>>;
};


export type QueryGetInputObjectConfigArgs = {
  name: Scalars['String']['input'];
};


export type QuerySmartKnobStatusArgs = {
  deviceId?: InputMaybe<Scalars['String']['input']>;
};

/** Sensor test completed event from SmartKnob */
export type SensorTestCompletedEvent = Event & {
  __typename?: 'SensorTestCompletedEvent';
  /** Current haptics config ID */
  configId: Scalars['String']['output'];
  /** Device ID that generated the event */
  deviceId: Scalars['String']['output'];
  /** Error message if failed */
  errorMessage?: Maybe<Scalars['String']['output']>;
  /** The Event's ID */
  id: Scalars['ID']['output'];
  /** Raw sensor angle reading */
  rawAngle: Scalars['Float']['output'];
  /** Test success/failure */
  success: Scalars['Boolean']['output'];
  /** Event timestamp */
  timestamp: Scalars['DateTime']['output'];
  /** Event type for filtering */
  type: EventType;
};

/** Sensor test event from SmartKnob */
export type SensorTestEvent = Event & {
  __typename?: 'SensorTestEvent';
  /** Device ID that generated the event */
  deviceId: Scalars['String']['output'];
  /** Error message if test failed */
  errorMessage?: Maybe<Scalars['String']['output']>;
  /** The Event's ID */
  id: Scalars['ID']['output'];
  /** Sensor working status */
  sensorWorking: Scalars['Boolean']['output'];
  /** Test state */
  state: Scalars['Int']['output'];
  /** Event timestamp */
  timestamp: Scalars['DateTime']['output'];
  /** Event type for filtering */
  type: EventType;
};

/** Sensor test started event from SmartKnob */
export type SensorTestStartedEvent = Event & {
  __typename?: 'SensorTestStartedEvent';
  /** Current haptics config ID */
  configId: Scalars['String']['output'];
  /** Device ID that generated the event */
  deviceId: Scalars['String']['output'];
  /** The Event's ID */
  id: Scalars['ID']['output'];
  /** Event timestamp */
  timestamp: Scalars['DateTime']['output'];
  /** Event type for filtering */
  type: EventType;
};

/** Response for SmartKnob operations */
export type SmartKnobResponse = {
  __typename?: 'SmartKnobResponse';
  /** Error details if operation failed */
  error?: Maybe<Scalars['String']['output']>;
  /** Response message */
  message?: Maybe<Scalars['String']['output']>;
  /** Operation success status */
  success: Scalars['Boolean']['output'];
};

export type SmartKnobStatus = {
  __typename?: 'SmartKnobStatus';
  /** Device connection status */
  connected: Scalars['Boolean']['output'];
  /** Current angle in degrees */
  currentAngle: Scalars['Float']['output'];
  /** Global angle in degrees */
  globalAngle: Scalars['Float']['output'];
  /** Last event timestamp */
  lastEventTime?: Maybe<Scalars['DateTime']['output']>;
  /** Motor enabled status */
  motorEnabled: Scalars['Boolean']['output'];
  /** System ready status */
  systemReady: Scalars['Boolean']['output'];
  /** Current temperature in Celsius */
  temperature: Scalars['Float']['output'];
  /** Temperature status */
  temperatureStatus: Scalars['String']['output'];
};

/** Snap point reached event from SmartKnob */
export type SnapPointReachedEvent = Event & {
  __typename?: 'SnapPointReachedEvent';
  /** Current angle in degrees */
  angle: Scalars['Float']['output'];
  /** Angle past the current snap point */
  anglePastItem: Scalars['Float']['output'];
  /** Current haptics config ID */
  configId: Scalars['String']['output'];
  /** Device ID that generated the event */
  deviceId: Scalars['String']['output'];
  /** Global angle (multi-rotation) in degrees */
  globalAngle: Scalars['Float']['output'];
  /** The Event's ID */
  id: Scalars['ID']['output'];
  /** Current snap point index */
  itemIndex: Scalars['Int']['output'];
  /** Previous snap point index */
  prevItemIndex: Scalars['Int']['output'];
  /** Rotation direction (-1 for CCW, 1 for CW) */
  rotationDirection: Scalars['Int']['output'];
  /** Event timestamp */
  timestamp: Scalars['DateTime']['output'];
  /** Event type for filtering */
  type: EventType;
};

export type Subscription = {
  __typename?: 'Subscription';
  /** Subscribe to events with optional filtering */
  event: Event;
};


export type SubscriptionEventArgs = {
  deviceId?: InputMaybe<Scalars['String']['input']>;
  types?: InputMaybe<Array<InputMaybe<EventType>>>;
};

/** System startup event from SmartKnob */
export type SystemStartupEvent = Event & {
  __typename?: 'SystemStartupEvent';
  /** Device ID that generated the event */
  deviceId: Scalars['String']['output'];
  /** The Event's ID */
  id: Scalars['ID']['output'];
  /** Motor initialized status */
  motorInitialized: Scalars['Boolean']['output'];
  /** Sensor initialized status */
  sensorInitialized: Scalars['Boolean']['output'];
  /** System ready status */
  systemReady: Scalars['Boolean']['output'];
  /** Temperature sensor ready status */
  temperatureSensorReady: Scalars['Boolean']['output'];
  /** Event timestamp */
  timestamp: Scalars['DateTime']['output'];
  /** Event type for filtering */
  type: EventType;
};

/** TMC status event from SmartKnob */
export type TmcStatusEvent = Event & {
  __typename?: 'TMCStatusEvent';
  /** Device ID that generated the event */
  deviceId: Scalars['String']['output'];
  /** Fault code if status indicates fault */
  faultCode?: Maybe<Scalars['Int']['output']>;
  /** The Event's ID */
  id: Scalars['ID']['output'];
  /** TMC status */
  status: Scalars['Int']['output'];
  /** Event timestamp */
  timestamp: Scalars['DateTime']['output'];
  /** Event type for filtering */
  type: EventType;
};

/** Temperature change event from SmartKnob */
export type TemperatureChangeEvent = Event & {
  __typename?: 'TemperatureChangeEvent';
  /** Device ID that generated the event */
  deviceId: Scalars['String']['output'];
  /** The Event's ID */
  id: Scalars['ID']['output'];
  /** Temperature state */
  state: Scalars['Int']['output'];
  /** Temperature in degrees Celsius */
  temperature: Scalars['Float']['output'];
  /** Event timestamp */
  timestamp: Scalars['DateTime']['output'];
  /** Event type for filtering */
  type: EventType;
};

/** Represents a TemperatureConfig in the system */
export type TemperatureConfig = Config & {
  __typename?: 'TemperatureConfig';
  /** Enable automatic shutdown on critical temperature */
  autoShutdown: Scalars['Boolean']['output'];
  /** Critical temperature threshold in Celsius */
  criticalTemp: Scalars['Float']['output'];
  /** Configuration description */
  description?: Maybe<Scalars['String']['output']>;
  /** Whether this config is currently active */
  isActive: Scalars['Boolean']['output'];
  /** Configuration name */
  name: Scalars['String']['output'];
  /** Warning temperature threshold in Celsius */
  warningTemp: Scalars['Float']['output'];
};

export type TemperatureConfigInput = {
  /** Enable automatic shutdown on critical temperature */
  autoShutdown: Scalars['Boolean']['input'];
  /** Critical temperature threshold in Celsius */
  criticalTemp: Scalars['Float']['input'];
  /** Warning temperature threshold in Celsius */
  warningTemp: Scalars['Float']['input'];
};

export enum UnitTypeEnum {
  /** Drained Gram */
  Dg = 'DG',
  /** Gram */
  G = 'G',
  /** Kilogram */
  Kg = 'KG',
  /** Litre */
  L = 'L',
  /** Milligram */
  Mg = 'MG',
  /** Milliliter */
  Ml = 'ML',
  /** Piece */
  Piece = 'PIECE',
  /** Pinch */
  Pinch = 'PINCH',
  /** Portion */
  Portion = 'PORTION',
  /** Table Spoon */
  Tbsp = 'TBSP',
  /** Tea Spoon */
  Tsp = 'TSP',
  /** Unit */
  Unit = 'UNIT'
}

/** Week Days */
export enum WeekDayEnum {
  /** Friday */
  Friday = 'FRIDAY',
  /** Monday */
  Monday = 'MONDAY',
  /** Saturday */
  Saturday = 'SATURDAY',
  /** Sunday */
  Sunday = 'SUNDAY',
  /** Thursday */
  Thursday = 'THURSDAY',
  /** Tuesday */
  Tuesday = 'TUESDAY',
  /** Wednesday */
  Wednesday = 'WEDNESDAY'
}

/** YearMonths */
export enum YearMonthsEnum {
  /** April */
  April = 'APRIL',
  /** August */
  August = 'AUGUST',
  /** December */
  December = 'DECEMBER',
  /** February */
  February = 'FEBRUARY',
  /** January */
  January = 'JANUARY',
  /** July */
  July = 'JULY',
  /** June */
  June = 'JUNE',
  /** March */
  March = 'MARCH',
  /** May */
  May = 'MAY',
  /** November */
  November = 'NOVEMBER',
  /** October */
  October = 'OCTOBER',
  /** September */
  September = 'SEPTEMBER'
}

export type SmartKnobStatusFragmentFragment = { __typename?: 'SmartKnobStatus', connected: boolean, currentAngle: number, globalAngle: number, temperature: number, temperatureStatus: string, motorEnabled: boolean, systemReady: boolean, lastEventTime?: any | null } & { ' $fragmentName'?: 'SmartKnobStatusFragmentFragment' };

export type GetDeviceStatusQueryVariables = Exact<{
  deviceId: Scalars['String']['input'];
}>;


export type GetDeviceStatusQuery = { __typename?: 'Query', smartKnobStatus: (
    { __typename?: 'SmartKnobStatus' }
    & { ' $fragmentRefs'?: { 'SmartKnobStatusFragmentFragment': SmartKnobStatusFragmentFragment } }
  ) };

export type ConnectDeviceMutationVariables = Exact<{
  deviceId: Scalars['String']['input'];
  port: Scalars['String']['input'];
  baudRate?: InputMaybe<Scalars['Int']['input']>;
}>;


export type ConnectDeviceMutation = { __typename?: 'Mutation', connectSmartKnob: (
    { __typename?: 'SmartKnobResponse' }
    & { ' $fragmentRefs'?: { 'SmartKnobResponseFragmentFragment': SmartKnobResponseFragmentFragment } }
  ) };

export type DisconnectDeviceMutationVariables = Exact<{
  deviceId: Scalars['String']['input'];
}>;


export type DisconnectDeviceMutation = { __typename?: 'Mutation', disconnectSmartKnob: (
    { __typename?: 'SmartKnobResponse' }
    & { ' $fragmentRefs'?: { 'SmartKnobResponseFragmentFragment': SmartKnobResponseFragmentFragment } }
  ) };

export type ResetDeviceMutationVariables = Exact<{
  deviceId: Scalars['String']['input'];
}>;


export type ResetDeviceMutation = { __typename?: 'Mutation', resetSmartKnob: (
    { __typename?: 'SmartKnobResponse' }
    & { ' $fragmentRefs'?: { 'SmartKnobResponseFragmentFragment': SmartKnobResponseFragmentFragment } }
  ) };

export type SetMotorEnabledMutationVariables = Exact<{
  deviceId: Scalars['String']['input'];
  enabled: Scalars['Boolean']['input'];
}>;


export type SetMotorEnabledMutation = { __typename?: 'Mutation', setMotorEnabled: (
    { __typename?: 'SmartKnobResponse' }
    & { ' $fragmentRefs'?: { 'SmartKnobResponseFragmentFragment': SmartKnobResponseFragmentFragment } }
  ) };

export type StartMotorCalibrationMutationVariables = Exact<{ [key: string]: never; }>;


export type StartMotorCalibrationMutation = { __typename?: 'Mutation', startMotorCalibration: boolean };

export type SetMotorTorqueLimitMutationVariables = Exact<{
  deviceId: Scalars['String']['input'];
  maxTorque: Scalars['Float']['input'];
}>;


export type SetMotorTorqueLimitMutation = { __typename?: 'Mutation', setMotorTorqueLimit: (
    { __typename?: 'SmartKnobResponse' }
    & { ' $fragmentRefs'?: { 'SmartKnobResponseFragmentFragment': SmartKnobResponseFragmentFragment } }
  ) };

export type StartSensorTestMutationVariables = Exact<{
  deviceId: Scalars['String']['input'];
}>;


export type StartSensorTestMutation = { __typename?: 'Mutation', startSensorTest: (
    { __typename?: 'SmartKnobResponse' }
    & { ' $fragmentRefs'?: { 'SmartKnobResponseFragmentFragment': SmartKnobResponseFragmentFragment } }
  ) };

export type GetDeviceInfoMutationVariables = Exact<{
  deviceId: Scalars['String']['input'];
}>;


export type GetDeviceInfoMutation = { __typename?: 'Mutation', getDeviceInfo: (
    { __typename?: 'SmartKnobResponse' }
    & { ' $fragmentRefs'?: { 'SmartKnobResponseFragmentFragment': SmartKnobResponseFragmentFragment } }
  ) };

export type LightingConfigFragmentFragment = { __typename?: 'LightingConfig', name: string, description?: string | null, isActive: boolean, mode: number, red: number, green: number, blue: number, brightness: number, animationSpeed: number } & { ' $fragmentName'?: 'LightingConfigFragmentFragment' };

export type GetLightingConfigQueryVariables = Exact<{
  deviceId: Scalars['String']['input'];
}>;


export type GetLightingConfigQuery = { __typename?: 'Query', currentLightingConfig?: (
    { __typename?: 'LightingConfig' }
    & { ' $fragmentRefs'?: { 'LightingConfigFragmentFragment': LightingConfigFragmentFragment } }
  ) | null };

export type SetLightingConfigMutationVariables = Exact<{
  config: LightingConfigInput;
}>;


export type SetLightingConfigMutation = { __typename?: 'Mutation', sendLightingConfig: boolean };

export type SendLightEventMutationVariables = Exact<{
  deviceId: Scalars['String']['input'];
  event: LightEventInput;
}>;


export type SendLightEventMutation = { __typename?: 'Mutation', sendLightEvent: (
    { __typename?: 'SmartKnobResponse' }
    & { ' $fragmentRefs'?: { 'SmartKnobResponseFragmentFragment': SmartKnobResponseFragmentFragment } }
  ) };

export type MotorConfigFragmentFragment = { __typename?: 'MotorConfig', name: string, description?: string | null, isActive: boolean, enabled: boolean, maxTorque: number, velocityLimit: number, calibrationStatus: CalibrationStatus, pidGains?: { __typename?: 'PIDGains', kp: number, ki: number, kd: number } | null } & { ' $fragmentName'?: 'MotorConfigFragmentFragment' };

export type GetMotorConfigQueryVariables = Exact<{
  deviceId: Scalars['String']['input'];
}>;


export type GetMotorConfigQuery = { __typename?: 'Query', currentMotorConfig?: (
    { __typename?: 'MotorConfig' }
    & { ' $fragmentRefs'?: { 'MotorConfigFragmentFragment': MotorConfigFragmentFragment } }
  ) | null };

export type SetMotorConfigMutationVariables = Exact<{
  config: MotorConfigInput;
}>;


export type SetMotorConfigMutation = { __typename?: 'Mutation', sendMotorConfig: boolean };

export type TemperatureConfigFragmentFragment = { __typename?: 'TemperatureConfig', name: string, description?: string | null, isActive: boolean, warningTemp: number, criticalTemp: number, autoShutdown: boolean } & { ' $fragmentName'?: 'TemperatureConfigFragmentFragment' };

export type GetTemperatureConfigQueryVariables = Exact<{
  deviceId: Scalars['String']['input'];
}>;


export type GetTemperatureConfigQuery = { __typename?: 'Query', currentTemperatureConfig?: (
    { __typename?: 'TemperatureConfig' }
    & { ' $fragmentRefs'?: { 'TemperatureConfigFragmentFragment': TemperatureConfigFragmentFragment } }
  ) | null };

export type SetTemperatureConfigMutationVariables = Exact<{
  config: TemperatureConfigInput;
}>;


export type SetTemperatureConfigMutation = { __typename?: 'Mutation', sendTemperatureConfig: boolean };

export type DetentReachedEventFragmentFragment = { __typename?: 'DetentReachedEvent', configId: string, angle: number, globalAngle: number, itemIndex: number, prevItemIndex: number, rotationDirection: number, anglePastItem: number } & { ' $fragmentName'?: 'DetentReachedEventFragmentFragment' };

export type AngleChangeEventFragmentFragment = { __typename?: 'AngleChangeEvent', id: string, configId: string, timestamp: any, deviceId: string, type: EventType, angle: number, globalAngle: number, eventType: number, itemIndex: number, prevItemIndex: number, rotationDirection: number, anglePastItem: number } & { ' $fragmentName'?: 'AngleChangeEventFragmentFragment' };

export type TemperatureChangeEventFragmentFragment = { __typename?: 'TemperatureChangeEvent', id: string, timestamp: any, deviceId: string, type: EventType, temperature: number, state: number } & { ' $fragmentName'?: 'TemperatureChangeEventFragmentFragment' };

export type EndStopReachedEventFragmentFragment = { __typename?: 'EndStopReachedEvent', id: string, configId: string, timestamp: any, deviceId: string, type: EventType, angle: number, globalAngle: number, itemIndex: number, prevItemIndex: number, rotationDirection: number, anglePastItem: number } & { ' $fragmentName'?: 'EndStopReachedEventFragmentFragment' };

export type MotorCalibrationEventFragmentFragment = { __typename?: 'MotorCalibrationEvent', id: string, timestamp: any, deviceId: string, type: EventType, state: number, progress: number, errorMessage?: string | null } & { ' $fragmentName'?: 'MotorCalibrationEventFragmentFragment' };

export type SensorTestEventFragmentFragment = { __typename?: 'SensorTestEvent', id: string, timestamp: any, deviceId: string, type: EventType, state: number, sensorWorking: boolean, errorMessage?: string | null } & { ' $fragmentName'?: 'SensorTestEventFragmentFragment' };

export type SnapPointReachedEventFragmentFragment = { __typename?: 'SnapPointReachedEvent', id: string, timestamp: any, deviceId: string, type: EventType, angle: number, globalAngle: number, itemIndex: number, prevItemIndex: number, rotationDirection: number, anglePastItem: number } & { ' $fragmentName'?: 'SnapPointReachedEventFragmentFragment' };

export type SystemStartupEventFragmentFragment = { __typename?: 'SystemStartupEvent', id: string, timestamp: any, deviceId: string, type: EventType, systemReady: boolean, motorInitialized: boolean, sensorInitialized: boolean, temperatureSensorReady: boolean } & { ' $fragmentName'?: 'SystemStartupEventFragmentFragment' };

export type TmcStatusEventFragmentFragment = { __typename?: 'TMCStatusEvent', id: string, timestamp: any, deviceId: string, type: EventType, status: number, faultCode?: number | null } & { ' $fragmentName'?: 'TmcStatusEventFragmentFragment' };

export type HapticsConfiguredEventFragmentFragment = { __typename?: 'HapticsConfiguredEvent', id: string, timestamp: any, deviceId: string, type: EventType, configId: string, angle: number, detentCount: number, strength: number, snapDetents: boolean, firstEndStop?: number | null, secondEndStop?: number | null } & { ' $fragmentName'?: 'HapticsConfiguredEventFragmentFragment' };

type EventFragment_AngleChangeEvent_Fragment = (
  { __typename?: 'AngleChangeEvent', id: string, timestamp: any, deviceId: string }
  & { ' $fragmentRefs'?: { 'AngleChangeEventFragmentFragment': AngleChangeEventFragmentFragment } }
) & { ' $fragmentName'?: 'EventFragment_AngleChangeEvent_Fragment' };

type EventFragment_DetentReachedEvent_Fragment = (
  { __typename?: 'DetentReachedEvent', id: string, timestamp: any, deviceId: string }
  & { ' $fragmentRefs'?: { 'DetentReachedEventFragmentFragment': DetentReachedEventFragmentFragment } }
) & { ' $fragmentName'?: 'EventFragment_DetentReachedEvent_Fragment' };

type EventFragment_EndStopReachedEvent_Fragment = (
  { __typename?: 'EndStopReachedEvent', id: string, timestamp: any, deviceId: string }
  & { ' $fragmentRefs'?: { 'EndStopReachedEventFragmentFragment': EndStopReachedEventFragmentFragment } }
) & { ' $fragmentName'?: 'EventFragment_EndStopReachedEvent_Fragment' };

type EventFragment_HapticsConfiguredEvent_Fragment = (
  { __typename?: 'HapticsConfiguredEvent', id: string, timestamp: any, deviceId: string }
  & { ' $fragmentRefs'?: { 'HapticsConfiguredEventFragmentFragment': HapticsConfiguredEventFragmentFragment } }
) & { ' $fragmentName'?: 'EventFragment_HapticsConfiguredEvent_Fragment' };

type EventFragment_MotorCalibrationCompletedEvent_Fragment = { __typename?: 'MotorCalibrationCompletedEvent', id: string, timestamp: any, deviceId: string } & { ' $fragmentName'?: 'EventFragment_MotorCalibrationCompletedEvent_Fragment' };

type EventFragment_MotorCalibrationEvent_Fragment = (
  { __typename?: 'MotorCalibrationEvent', id: string, timestamp: any, deviceId: string }
  & { ' $fragmentRefs'?: { 'MotorCalibrationEventFragmentFragment': MotorCalibrationEventFragmentFragment } }
) & { ' $fragmentName'?: 'EventFragment_MotorCalibrationEvent_Fragment' };

type EventFragment_MotorCalibrationStartedEvent_Fragment = { __typename?: 'MotorCalibrationStartedEvent', id: string, timestamp: any, deviceId: string } & { ' $fragmentName'?: 'EventFragment_MotorCalibrationStartedEvent_Fragment' };

type EventFragment_SensorTestCompletedEvent_Fragment = { __typename?: 'SensorTestCompletedEvent', id: string, timestamp: any, deviceId: string } & { ' $fragmentName'?: 'EventFragment_SensorTestCompletedEvent_Fragment' };

type EventFragment_SensorTestEvent_Fragment = (
  { __typename?: 'SensorTestEvent', id: string, timestamp: any, deviceId: string }
  & { ' $fragmentRefs'?: { 'SensorTestEventFragmentFragment': SensorTestEventFragmentFragment } }
) & { ' $fragmentName'?: 'EventFragment_SensorTestEvent_Fragment' };

type EventFragment_SensorTestStartedEvent_Fragment = { __typename?: 'SensorTestStartedEvent', id: string, timestamp: any, deviceId: string } & { ' $fragmentName'?: 'EventFragment_SensorTestStartedEvent_Fragment' };

type EventFragment_SnapPointReachedEvent_Fragment = (
  { __typename?: 'SnapPointReachedEvent', id: string, timestamp: any, deviceId: string }
  & { ' $fragmentRefs'?: { 'SnapPointReachedEventFragmentFragment': SnapPointReachedEventFragmentFragment } }
) & { ' $fragmentName'?: 'EventFragment_SnapPointReachedEvent_Fragment' };

type EventFragment_SystemStartupEvent_Fragment = (
  { __typename?: 'SystemStartupEvent', id: string, timestamp: any, deviceId: string }
  & { ' $fragmentRefs'?: { 'SystemStartupEventFragmentFragment': SystemStartupEventFragmentFragment } }
) & { ' $fragmentName'?: 'EventFragment_SystemStartupEvent_Fragment' };

type EventFragment_TmcStatusEvent_Fragment = (
  { __typename?: 'TMCStatusEvent', id: string, timestamp: any, deviceId: string }
  & { ' $fragmentRefs'?: { 'TmcStatusEventFragmentFragment': TmcStatusEventFragmentFragment } }
) & { ' $fragmentName'?: 'EventFragment_TmcStatusEvent_Fragment' };

type EventFragment_TemperatureChangeEvent_Fragment = (
  { __typename?: 'TemperatureChangeEvent', id: string, timestamp: any, deviceId: string }
  & { ' $fragmentRefs'?: { 'TemperatureChangeEventFragmentFragment': TemperatureChangeEventFragmentFragment } }
) & { ' $fragmentName'?: 'EventFragment_TemperatureChangeEvent_Fragment' };

export type EventFragmentFragment =
  | EventFragment_AngleChangeEvent_Fragment
  | EventFragment_DetentReachedEvent_Fragment
  | EventFragment_EndStopReachedEvent_Fragment
  | EventFragment_HapticsConfiguredEvent_Fragment
  | EventFragment_MotorCalibrationCompletedEvent_Fragment
  | EventFragment_MotorCalibrationEvent_Fragment
  | EventFragment_MotorCalibrationStartedEvent_Fragment
  | EventFragment_SensorTestCompletedEvent_Fragment
  | EventFragment_SensorTestEvent_Fragment
  | EventFragment_SensorTestStartedEvent_Fragment
  | EventFragment_SnapPointReachedEvent_Fragment
  | EventFragment_SystemStartupEvent_Fragment
  | EventFragment_TmcStatusEvent_Fragment
  | EventFragment_TemperatureChangeEvent_Fragment
;

export type EventsSubscriptionVariables = Exact<{ [key: string]: never; }>;


export type EventsSubscription = { __typename?: 'Subscription', event:
    | (
      { __typename?: 'AngleChangeEvent' }
      & { ' $fragmentRefs'?: { 'EventFragment_AngleChangeEvent_Fragment': EventFragment_AngleChangeEvent_Fragment } }
    )
    | (
      { __typename?: 'DetentReachedEvent' }
      & { ' $fragmentRefs'?: { 'EventFragment_DetentReachedEvent_Fragment': EventFragment_DetentReachedEvent_Fragment } }
    )
    | (
      { __typename?: 'EndStopReachedEvent' }
      & { ' $fragmentRefs'?: { 'EventFragment_EndStopReachedEvent_Fragment': EventFragment_EndStopReachedEvent_Fragment } }
    )
    | (
      { __typename?: 'HapticsConfiguredEvent' }
      & { ' $fragmentRefs'?: { 'EventFragment_HapticsConfiguredEvent_Fragment': EventFragment_HapticsConfiguredEvent_Fragment } }
    )
    | (
      { __typename?: 'MotorCalibrationCompletedEvent' }
      & { ' $fragmentRefs'?: { 'EventFragment_MotorCalibrationCompletedEvent_Fragment': EventFragment_MotorCalibrationCompletedEvent_Fragment } }
    )
    | (
      { __typename?: 'MotorCalibrationEvent' }
      & { ' $fragmentRefs'?: { 'EventFragment_MotorCalibrationEvent_Fragment': EventFragment_MotorCalibrationEvent_Fragment } }
    )
    | (
      { __typename?: 'MotorCalibrationStartedEvent' }
      & { ' $fragmentRefs'?: { 'EventFragment_MotorCalibrationStartedEvent_Fragment': EventFragment_MotorCalibrationStartedEvent_Fragment } }
    )
    | (
      { __typename?: 'SensorTestCompletedEvent' }
      & { ' $fragmentRefs'?: { 'EventFragment_SensorTestCompletedEvent_Fragment': EventFragment_SensorTestCompletedEvent_Fragment } }
    )
    | (
      { __typename?: 'SensorTestEvent' }
      & { ' $fragmentRefs'?: { 'EventFragment_SensorTestEvent_Fragment': EventFragment_SensorTestEvent_Fragment } }
    )
    | (
      { __typename?: 'SensorTestStartedEvent' }
      & { ' $fragmentRefs'?: { 'EventFragment_SensorTestStartedEvent_Fragment': EventFragment_SensorTestStartedEvent_Fragment } }
    )
    | (
      { __typename?: 'SnapPointReachedEvent' }
      & { ' $fragmentRefs'?: { 'EventFragment_SnapPointReachedEvent_Fragment': EventFragment_SnapPointReachedEvent_Fragment } }
    )
    | (
      { __typename?: 'SystemStartupEvent' }
      & { ' $fragmentRefs'?: { 'EventFragment_SystemStartupEvent_Fragment': EventFragment_SystemStartupEvent_Fragment } }
    )
    | (
      { __typename?: 'TMCStatusEvent' }
      & { ' $fragmentRefs'?: { 'EventFragment_TmcStatusEvent_Fragment': EventFragment_TmcStatusEvent_Fragment } }
    )
    | (
      { __typename?: 'TemperatureChangeEvent' }
      & { ' $fragmentRefs'?: { 'EventFragment_TemperatureChangeEvent_Fragment': EventFragment_TemperatureChangeEvent_Fragment } }
    )
   };

export type SmartKnobResponseFragmentFragment = { __typename?: 'SmartKnobResponse', success: boolean, message?: string | null, error?: string | null } & { ' $fragmentName'?: 'SmartKnobResponseFragmentFragment' };

export type HapticsConfigFragmentFragment = { __typename?: 'HapticsConfig', name: string, description?: string | null, isActive: boolean, angle: number, detentCount?: number | null, snapDetents?: boolean | null, strength?: number | null, firstEndStop?: number | null, secondEndStop?: number | null, globalAngleRevolutionsOffset?: number | null } & { ' $fragmentName'?: 'HapticsConfigFragmentFragment' };

export type SendHapticEventMutationVariables = Exact<{
  deviceId: Scalars['String']['input'];
  event: HapticEventInput;
}>;


export type SendHapticEventMutation = { __typename?: 'Mutation', sendHapticEvent: (
    { __typename?: 'SmartKnobResponse' }
    & { ' $fragmentRefs'?: { 'SmartKnobResponseFragmentFragment': SmartKnobResponseFragmentFragment } }
  ) };

export type GetHapticsConfigQueryVariables = Exact<{
  deviceId: Scalars['String']['input'];
}>;


export type GetHapticsConfigQuery = { __typename?: 'Query', currentHapticsConfig?: (
    { __typename?: 'HapticsConfig' }
    & { ' $fragmentRefs'?: { 'HapticsConfigFragmentFragment': HapticsConfigFragmentFragment } }
  ) | null };

export type SetHapticsConfigMutationVariables = Exact<{
  config: HapticsConfigInput;
}>;


export type SetHapticsConfigMutation = { __typename?: 'Mutation', sendHapticsConfig: boolean };

export const SmartKnobStatusFragmentFragmentDoc = {"kind":"Document","definitions":[{"kind":"FragmentDefinition","name":{"kind":"Name","value":"SmartKnobStatusFragment"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"SmartKnobStatus"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"connected"}},{"kind":"Field","name":{"kind":"Name","value":"currentAngle"}},{"kind":"Field","name":{"kind":"Name","value":"globalAngle"}},{"kind":"Field","name":{"kind":"Name","value":"temperature"}},{"kind":"Field","name":{"kind":"Name","value":"temperatureStatus"}},{"kind":"Field","name":{"kind":"Name","value":"motorEnabled"}},{"kind":"Field","name":{"kind":"Name","value":"systemReady"}},{"kind":"Field","name":{"kind":"Name","value":"lastEventTime"}}]}}]} as unknown as DocumentNode<SmartKnobStatusFragmentFragment, unknown>;
export const LightingConfigFragmentFragmentDoc = {"kind":"Document","definitions":[{"kind":"FragmentDefinition","name":{"kind":"Name","value":"LightingConfigFragment"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"LightingConfig"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"description"}},{"kind":"Field","name":{"kind":"Name","value":"isActive"}},{"kind":"Field","name":{"kind":"Name","value":"mode"}},{"kind":"Field","name":{"kind":"Name","value":"red"}},{"kind":"Field","name":{"kind":"Name","value":"green"}},{"kind":"Field","name":{"kind":"Name","value":"blue"}},{"kind":"Field","name":{"kind":"Name","value":"brightness"}},{"kind":"Field","name":{"kind":"Name","value":"animationSpeed"}}]}}]} as unknown as DocumentNode<LightingConfigFragmentFragment, unknown>;
export const MotorConfigFragmentFragmentDoc = {"kind":"Document","definitions":[{"kind":"FragmentDefinition","name":{"kind":"Name","value":"MotorConfigFragment"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"MotorConfig"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"description"}},{"kind":"Field","name":{"kind":"Name","value":"isActive"}},{"kind":"Field","name":{"kind":"Name","value":"enabled"}},{"kind":"Field","name":{"kind":"Name","value":"maxTorque"}},{"kind":"Field","name":{"kind":"Name","value":"velocityLimit"}},{"kind":"Field","name":{"kind":"Name","value":"pidGains"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"kp"}},{"kind":"Field","name":{"kind":"Name","value":"ki"}},{"kind":"Field","name":{"kind":"Name","value":"kd"}}]}},{"kind":"Field","name":{"kind":"Name","value":"calibrationStatus"}}]}}]} as unknown as DocumentNode<MotorConfigFragmentFragment, unknown>;
export const TemperatureConfigFragmentFragmentDoc = {"kind":"Document","definitions":[{"kind":"FragmentDefinition","name":{"kind":"Name","value":"TemperatureConfigFragment"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"TemperatureConfig"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"description"}},{"kind":"Field","name":{"kind":"Name","value":"isActive"}},{"kind":"Field","name":{"kind":"Name","value":"warningTemp"}},{"kind":"Field","name":{"kind":"Name","value":"criticalTemp"}},{"kind":"Field","name":{"kind":"Name","value":"autoShutdown"}}]}}]} as unknown as DocumentNode<TemperatureConfigFragmentFragment, unknown>;
export const DetentReachedEventFragmentFragmentDoc = {"kind":"Document","definitions":[{"kind":"FragmentDefinition","name":{"kind":"Name","value":"DetentReachedEventFragment"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"DetentReachedEvent"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"configId"}},{"kind":"Field","name":{"kind":"Name","value":"angle"}},{"kind":"Field","name":{"kind":"Name","value":"globalAngle"}},{"kind":"Field","name":{"kind":"Name","value":"itemIndex"}},{"kind":"Field","name":{"kind":"Name","value":"prevItemIndex"}},{"kind":"Field","name":{"kind":"Name","value":"rotationDirection"}},{"kind":"Field","name":{"kind":"Name","value":"anglePastItem"}}]}}]} as unknown as DocumentNode<DetentReachedEventFragmentFragment, unknown>;
export const AngleChangeEventFragmentFragmentDoc = {"kind":"Document","definitions":[{"kind":"FragmentDefinition","name":{"kind":"Name","value":"AngleChangeEventFragment"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"AngleChangeEvent"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"configId"}},{"kind":"Field","name":{"kind":"Name","value":"timestamp"}},{"kind":"Field","name":{"kind":"Name","value":"deviceId"}},{"kind":"Field","name":{"kind":"Name","value":"type"}},{"kind":"Field","name":{"kind":"Name","value":"angle"}},{"kind":"Field","name":{"kind":"Name","value":"globalAngle"}},{"kind":"Field","name":{"kind":"Name","value":"eventType"}},{"kind":"Field","name":{"kind":"Name","value":"itemIndex"}},{"kind":"Field","name":{"kind":"Name","value":"prevItemIndex"}},{"kind":"Field","name":{"kind":"Name","value":"rotationDirection"}},{"kind":"Field","name":{"kind":"Name","value":"anglePastItem"}}]}}]} as unknown as DocumentNode<AngleChangeEventFragmentFragment, unknown>;
export const TemperatureChangeEventFragmentFragmentDoc = {"kind":"Document","definitions":[{"kind":"FragmentDefinition","name":{"kind":"Name","value":"TemperatureChangeEventFragment"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"TemperatureChangeEvent"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"timestamp"}},{"kind":"Field","name":{"kind":"Name","value":"deviceId"}},{"kind":"Field","name":{"kind":"Name","value":"type"}},{"kind":"Field","name":{"kind":"Name","value":"temperature"}},{"kind":"Field","name":{"kind":"Name","value":"state"}}]}}]} as unknown as DocumentNode<TemperatureChangeEventFragmentFragment, unknown>;
export const EndStopReachedEventFragmentFragmentDoc = {"kind":"Document","definitions":[{"kind":"FragmentDefinition","name":{"kind":"Name","value":"EndStopReachedEventFragment"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"EndStopReachedEvent"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"configId"}},{"kind":"Field","name":{"kind":"Name","value":"timestamp"}},{"kind":"Field","name":{"kind":"Name","value":"deviceId"}},{"kind":"Field","name":{"kind":"Name","value":"type"}},{"kind":"Field","name":{"kind":"Name","value":"angle"}},{"kind":"Field","name":{"kind":"Name","value":"globalAngle"}},{"kind":"Field","name":{"kind":"Name","value":"itemIndex"}},{"kind":"Field","name":{"kind":"Name","value":"prevItemIndex"}},{"kind":"Field","name":{"kind":"Name","value":"rotationDirection"}},{"kind":"Field","name":{"kind":"Name","value":"anglePastItem"}}]}}]} as unknown as DocumentNode<EndStopReachedEventFragmentFragment, unknown>;
export const MotorCalibrationEventFragmentFragmentDoc = {"kind":"Document","definitions":[{"kind":"FragmentDefinition","name":{"kind":"Name","value":"MotorCalibrationEventFragment"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"MotorCalibrationEvent"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"timestamp"}},{"kind":"Field","name":{"kind":"Name","value":"deviceId"}},{"kind":"Field","name":{"kind":"Name","value":"type"}},{"kind":"Field","name":{"kind":"Name","value":"state"}},{"kind":"Field","name":{"kind":"Name","value":"progress"}},{"kind":"Field","name":{"kind":"Name","value":"errorMessage"}}]}}]} as unknown as DocumentNode<MotorCalibrationEventFragmentFragment, unknown>;
export const SensorTestEventFragmentFragmentDoc = {"kind":"Document","definitions":[{"kind":"FragmentDefinition","name":{"kind":"Name","value":"SensorTestEventFragment"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"SensorTestEvent"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"timestamp"}},{"kind":"Field","name":{"kind":"Name","value":"deviceId"}},{"kind":"Field","name":{"kind":"Name","value":"type"}},{"kind":"Field","name":{"kind":"Name","value":"state"}},{"kind":"Field","name":{"kind":"Name","value":"sensorWorking"}},{"kind":"Field","name":{"kind":"Name","value":"errorMessage"}}]}}]} as unknown as DocumentNode<SensorTestEventFragmentFragment, unknown>;
export const SnapPointReachedEventFragmentFragmentDoc = {"kind":"Document","definitions":[{"kind":"FragmentDefinition","name":{"kind":"Name","value":"SnapPointReachedEventFragment"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"SnapPointReachedEvent"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"timestamp"}},{"kind":"Field","name":{"kind":"Name","value":"deviceId"}},{"kind":"Field","name":{"kind":"Name","value":"type"}},{"kind":"Field","name":{"kind":"Name","value":"angle"}},{"kind":"Field","name":{"kind":"Name","value":"globalAngle"}},{"kind":"Field","name":{"kind":"Name","value":"itemIndex"}},{"kind":"Field","name":{"kind":"Name","value":"prevItemIndex"}},{"kind":"Field","name":{"kind":"Name","value":"rotationDirection"}},{"kind":"Field","name":{"kind":"Name","value":"anglePastItem"}}]}}]} as unknown as DocumentNode<SnapPointReachedEventFragmentFragment, unknown>;
export const SystemStartupEventFragmentFragmentDoc = {"kind":"Document","definitions":[{"kind":"FragmentDefinition","name":{"kind":"Name","value":"SystemStartupEventFragment"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"SystemStartupEvent"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"timestamp"}},{"kind":"Field","name":{"kind":"Name","value":"deviceId"}},{"kind":"Field","name":{"kind":"Name","value":"type"}},{"kind":"Field","name":{"kind":"Name","value":"systemReady"}},{"kind":"Field","name":{"kind":"Name","value":"motorInitialized"}},{"kind":"Field","name":{"kind":"Name","value":"sensorInitialized"}},{"kind":"Field","name":{"kind":"Name","value":"temperatureSensorReady"}}]}}]} as unknown as DocumentNode<SystemStartupEventFragmentFragment, unknown>;
export const TmcStatusEventFragmentFragmentDoc = {"kind":"Document","definitions":[{"kind":"FragmentDefinition","name":{"kind":"Name","value":"TMCStatusEventFragment"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"TMCStatusEvent"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"timestamp"}},{"kind":"Field","name":{"kind":"Name","value":"deviceId"}},{"kind":"Field","name":{"kind":"Name","value":"type"}},{"kind":"Field","name":{"kind":"Name","value":"status"}},{"kind":"Field","name":{"kind":"Name","value":"faultCode"}}]}}]} as unknown as DocumentNode<TmcStatusEventFragmentFragment, unknown>;
export const HapticsConfiguredEventFragmentFragmentDoc = {"kind":"Document","definitions":[{"kind":"FragmentDefinition","name":{"kind":"Name","value":"HapticsConfiguredEventFragment"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"HapticsConfiguredEvent"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"timestamp"}},{"kind":"Field","name":{"kind":"Name","value":"deviceId"}},{"kind":"Field","name":{"kind":"Name","value":"type"}},{"kind":"Field","name":{"kind":"Name","value":"configId"}},{"kind":"Field","name":{"kind":"Name","value":"angle"}},{"kind":"Field","name":{"kind":"Name","value":"detentCount"}},{"kind":"Field","name":{"kind":"Name","value":"strength"}},{"kind":"Field","name":{"kind":"Name","value":"snapDetents"}},{"kind":"Field","name":{"kind":"Name","value":"firstEndStop"}},{"kind":"Field","name":{"kind":"Name","value":"secondEndStop"}}]}}]} as unknown as DocumentNode<HapticsConfiguredEventFragmentFragment, unknown>;
export const EventFragmentFragmentDoc = {"kind":"Document","definitions":[{"kind":"FragmentDefinition","name":{"kind":"Name","value":"EventFragment"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Event"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"timestamp"}},{"kind":"Field","name":{"kind":"Name","value":"deviceId"}},{"kind":"FragmentSpread","name":{"kind":"Name","value":"DetentReachedEventFragment"}},{"kind":"FragmentSpread","name":{"kind":"Name","value":"AngleChangeEventFragment"}},{"kind":"FragmentSpread","name":{"kind":"Name","value":"TemperatureChangeEventFragment"}},{"kind":"FragmentSpread","name":{"kind":"Name","value":"EndStopReachedEventFragment"}},{"kind":"FragmentSpread","name":{"kind":"Name","value":"MotorCalibrationEventFragment"}},{"kind":"FragmentSpread","name":{"kind":"Name","value":"SensorTestEventFragment"}},{"kind":"FragmentSpread","name":{"kind":"Name","value":"SnapPointReachedEventFragment"}},{"kind":"FragmentSpread","name":{"kind":"Name","value":"SystemStartupEventFragment"}},{"kind":"FragmentSpread","name":{"kind":"Name","value":"TMCStatusEventFragment"}},{"kind":"FragmentSpread","name":{"kind":"Name","value":"HapticsConfiguredEventFragment"}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"DetentReachedEventFragment"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"DetentReachedEvent"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"configId"}},{"kind":"Field","name":{"kind":"Name","value":"angle"}},{"kind":"Field","name":{"kind":"Name","value":"globalAngle"}},{"kind":"Field","name":{"kind":"Name","value":"itemIndex"}},{"kind":"Field","name":{"kind":"Name","value":"prevItemIndex"}},{"kind":"Field","name":{"kind":"Name","value":"rotationDirection"}},{"kind":"Field","name":{"kind":"Name","value":"anglePastItem"}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"AngleChangeEventFragment"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"AngleChangeEvent"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"configId"}},{"kind":"Field","name":{"kind":"Name","value":"timestamp"}},{"kind":"Field","name":{"kind":"Name","value":"deviceId"}},{"kind":"Field","name":{"kind":"Name","value":"type"}},{"kind":"Field","name":{"kind":"Name","value":"angle"}},{"kind":"Field","name":{"kind":"Name","value":"globalAngle"}},{"kind":"Field","name":{"kind":"Name","value":"eventType"}},{"kind":"Field","name":{"kind":"Name","value":"itemIndex"}},{"kind":"Field","name":{"kind":"Name","value":"prevItemIndex"}},{"kind":"Field","name":{"kind":"Name","value":"rotationDirection"}},{"kind":"Field","name":{"kind":"Name","value":"anglePastItem"}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"TemperatureChangeEventFragment"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"TemperatureChangeEvent"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"timestamp"}},{"kind":"Field","name":{"kind":"Name","value":"deviceId"}},{"kind":"Field","name":{"kind":"Name","value":"type"}},{"kind":"Field","name":{"kind":"Name","value":"temperature"}},{"kind":"Field","name":{"kind":"Name","value":"state"}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"EndStopReachedEventFragment"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"EndStopReachedEvent"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"configId"}},{"kind":"Field","name":{"kind":"Name","value":"timestamp"}},{"kind":"Field","name":{"kind":"Name","value":"deviceId"}},{"kind":"Field","name":{"kind":"Name","value":"type"}},{"kind":"Field","name":{"kind":"Name","value":"angle"}},{"kind":"Field","name":{"kind":"Name","value":"globalAngle"}},{"kind":"Field","name":{"kind":"Name","value":"itemIndex"}},{"kind":"Field","name":{"kind":"Name","value":"prevItemIndex"}},{"kind":"Field","name":{"kind":"Name","value":"rotationDirection"}},{"kind":"Field","name":{"kind":"Name","value":"anglePastItem"}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"MotorCalibrationEventFragment"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"MotorCalibrationEvent"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"timestamp"}},{"kind":"Field","name":{"kind":"Name","value":"deviceId"}},{"kind":"Field","name":{"kind":"Name","value":"type"}},{"kind":"Field","name":{"kind":"Name","value":"state"}},{"kind":"Field","name":{"kind":"Name","value":"progress"}},{"kind":"Field","name":{"kind":"Name","value":"errorMessage"}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"SensorTestEventFragment"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"SensorTestEvent"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"timestamp"}},{"kind":"Field","name":{"kind":"Name","value":"deviceId"}},{"kind":"Field","name":{"kind":"Name","value":"type"}},{"kind":"Field","name":{"kind":"Name","value":"state"}},{"kind":"Field","name":{"kind":"Name","value":"sensorWorking"}},{"kind":"Field","name":{"kind":"Name","value":"errorMessage"}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"SnapPointReachedEventFragment"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"SnapPointReachedEvent"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"timestamp"}},{"kind":"Field","name":{"kind":"Name","value":"deviceId"}},{"kind":"Field","name":{"kind":"Name","value":"type"}},{"kind":"Field","name":{"kind":"Name","value":"angle"}},{"kind":"Field","name":{"kind":"Name","value":"globalAngle"}},{"kind":"Field","name":{"kind":"Name","value":"itemIndex"}},{"kind":"Field","name":{"kind":"Name","value":"prevItemIndex"}},{"kind":"Field","name":{"kind":"Name","value":"rotationDirection"}},{"kind":"Field","name":{"kind":"Name","value":"anglePastItem"}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"SystemStartupEventFragment"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"SystemStartupEvent"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"timestamp"}},{"kind":"Field","name":{"kind":"Name","value":"deviceId"}},{"kind":"Field","name":{"kind":"Name","value":"type"}},{"kind":"Field","name":{"kind":"Name","value":"systemReady"}},{"kind":"Field","name":{"kind":"Name","value":"motorInitialized"}},{"kind":"Field","name":{"kind":"Name","value":"sensorInitialized"}},{"kind":"Field","name":{"kind":"Name","value":"temperatureSensorReady"}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"TMCStatusEventFragment"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"TMCStatusEvent"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"timestamp"}},{"kind":"Field","name":{"kind":"Name","value":"deviceId"}},{"kind":"Field","name":{"kind":"Name","value":"type"}},{"kind":"Field","name":{"kind":"Name","value":"status"}},{"kind":"Field","name":{"kind":"Name","value":"faultCode"}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"HapticsConfiguredEventFragment"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"HapticsConfiguredEvent"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"timestamp"}},{"kind":"Field","name":{"kind":"Name","value":"deviceId"}},{"kind":"Field","name":{"kind":"Name","value":"type"}},{"kind":"Field","name":{"kind":"Name","value":"configId"}},{"kind":"Field","name":{"kind":"Name","value":"angle"}},{"kind":"Field","name":{"kind":"Name","value":"detentCount"}},{"kind":"Field","name":{"kind":"Name","value":"strength"}},{"kind":"Field","name":{"kind":"Name","value":"snapDetents"}},{"kind":"Field","name":{"kind":"Name","value":"firstEndStop"}},{"kind":"Field","name":{"kind":"Name","value":"secondEndStop"}}]}}]} as unknown as DocumentNode<EventFragmentFragment, unknown>;
export const SmartKnobResponseFragmentFragmentDoc = {"kind":"Document","definitions":[{"kind":"FragmentDefinition","name":{"kind":"Name","value":"SmartKnobResponseFragment"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"SmartKnobResponse"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"success"}},{"kind":"Field","name":{"kind":"Name","value":"message"}},{"kind":"Field","name":{"kind":"Name","value":"error"}}]}}]} as unknown as DocumentNode<SmartKnobResponseFragmentFragment, unknown>;
export const HapticsConfigFragmentFragmentDoc = {"kind":"Document","definitions":[{"kind":"FragmentDefinition","name":{"kind":"Name","value":"HapticsConfigFragment"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"HapticsConfig"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"description"}},{"kind":"Field","name":{"kind":"Name","value":"isActive"}},{"kind":"Field","name":{"kind":"Name","value":"angle"}},{"kind":"Field","name":{"kind":"Name","value":"detentCount"}},{"kind":"Field","name":{"kind":"Name","value":"snapDetents"}},{"kind":"Field","name":{"kind":"Name","value":"strength"}},{"kind":"Field","name":{"kind":"Name","value":"firstEndStop"}},{"kind":"Field","name":{"kind":"Name","value":"secondEndStop"}},{"kind":"Field","name":{"kind":"Name","value":"globalAngleRevolutionsOffset"}}]}}]} as unknown as DocumentNode<HapticsConfigFragmentFragment, unknown>;
export const GetDeviceStatusDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetDeviceStatus"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"deviceId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"smartKnobStatus"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"deviceId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"deviceId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"SmartKnobStatusFragment"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"SmartKnobStatusFragment"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"SmartKnobStatus"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"connected"}},{"kind":"Field","name":{"kind":"Name","value":"currentAngle"}},{"kind":"Field","name":{"kind":"Name","value":"globalAngle"}},{"kind":"Field","name":{"kind":"Name","value":"temperature"}},{"kind":"Field","name":{"kind":"Name","value":"temperatureStatus"}},{"kind":"Field","name":{"kind":"Name","value":"motorEnabled"}},{"kind":"Field","name":{"kind":"Name","value":"systemReady"}},{"kind":"Field","name":{"kind":"Name","value":"lastEventTime"}}]}}]} as unknown as DocumentNode<GetDeviceStatusQuery, GetDeviceStatusQueryVariables>;
export const ConnectDeviceDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"ConnectDevice"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"deviceId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"port"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"baudRate"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"connectSmartKnob"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"deviceId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"deviceId"}}},{"kind":"Argument","name":{"kind":"Name","value":"port"},"value":{"kind":"Variable","name":{"kind":"Name","value":"port"}}},{"kind":"Argument","name":{"kind":"Name","value":"baudRate"},"value":{"kind":"Variable","name":{"kind":"Name","value":"baudRate"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"SmartKnobResponseFragment"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"SmartKnobResponseFragment"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"SmartKnobResponse"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"success"}},{"kind":"Field","name":{"kind":"Name","value":"message"}},{"kind":"Field","name":{"kind":"Name","value":"error"}}]}}]} as unknown as DocumentNode<ConnectDeviceMutation, ConnectDeviceMutationVariables>;
export const DisconnectDeviceDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"DisconnectDevice"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"deviceId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"disconnectSmartKnob"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"deviceId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"deviceId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"SmartKnobResponseFragment"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"SmartKnobResponseFragment"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"SmartKnobResponse"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"success"}},{"kind":"Field","name":{"kind":"Name","value":"message"}},{"kind":"Field","name":{"kind":"Name","value":"error"}}]}}]} as unknown as DocumentNode<DisconnectDeviceMutation, DisconnectDeviceMutationVariables>;
export const ResetDeviceDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"ResetDevice"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"deviceId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"resetSmartKnob"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"deviceId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"deviceId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"SmartKnobResponseFragment"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"SmartKnobResponseFragment"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"SmartKnobResponse"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"success"}},{"kind":"Field","name":{"kind":"Name","value":"message"}},{"kind":"Field","name":{"kind":"Name","value":"error"}}]}}]} as unknown as DocumentNode<ResetDeviceMutation, ResetDeviceMutationVariables>;
export const SetMotorEnabledDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"SetMotorEnabled"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"deviceId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"enabled"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"setMotorEnabled"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"deviceId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"deviceId"}}},{"kind":"Argument","name":{"kind":"Name","value":"enabled"},"value":{"kind":"Variable","name":{"kind":"Name","value":"enabled"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"SmartKnobResponseFragment"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"SmartKnobResponseFragment"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"SmartKnobResponse"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"success"}},{"kind":"Field","name":{"kind":"Name","value":"message"}},{"kind":"Field","name":{"kind":"Name","value":"error"}}]}}]} as unknown as DocumentNode<SetMotorEnabledMutation, SetMotorEnabledMutationVariables>;
export const StartMotorCalibrationDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"StartMotorCalibration"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"startMotorCalibration"}}]}}]} as unknown as DocumentNode<StartMotorCalibrationMutation, StartMotorCalibrationMutationVariables>;
export const SetMotorTorqueLimitDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"SetMotorTorqueLimit"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"deviceId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"maxTorque"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Float"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"setMotorTorqueLimit"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"deviceId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"deviceId"}}},{"kind":"Argument","name":{"kind":"Name","value":"maxTorque"},"value":{"kind":"Variable","name":{"kind":"Name","value":"maxTorque"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"SmartKnobResponseFragment"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"SmartKnobResponseFragment"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"SmartKnobResponse"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"success"}},{"kind":"Field","name":{"kind":"Name","value":"message"}},{"kind":"Field","name":{"kind":"Name","value":"error"}}]}}]} as unknown as DocumentNode<SetMotorTorqueLimitMutation, SetMotorTorqueLimitMutationVariables>;
export const StartSensorTestDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"StartSensorTest"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"deviceId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"startSensorTest"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"deviceId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"deviceId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"SmartKnobResponseFragment"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"SmartKnobResponseFragment"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"SmartKnobResponse"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"success"}},{"kind":"Field","name":{"kind":"Name","value":"message"}},{"kind":"Field","name":{"kind":"Name","value":"error"}}]}}]} as unknown as DocumentNode<StartSensorTestMutation, StartSensorTestMutationVariables>;
export const GetDeviceInfoDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"GetDeviceInfo"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"deviceId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"getDeviceInfo"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"deviceId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"deviceId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"SmartKnobResponseFragment"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"SmartKnobResponseFragment"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"SmartKnobResponse"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"success"}},{"kind":"Field","name":{"kind":"Name","value":"message"}},{"kind":"Field","name":{"kind":"Name","value":"error"}}]}}]} as unknown as DocumentNode<GetDeviceInfoMutation, GetDeviceInfoMutationVariables>;
export const GetLightingConfigDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetLightingConfig"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"deviceId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"currentLightingConfig"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"deviceId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"deviceId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"LightingConfigFragment"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"LightingConfigFragment"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"LightingConfig"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"description"}},{"kind":"Field","name":{"kind":"Name","value":"isActive"}},{"kind":"Field","name":{"kind":"Name","value":"mode"}},{"kind":"Field","name":{"kind":"Name","value":"red"}},{"kind":"Field","name":{"kind":"Name","value":"green"}},{"kind":"Field","name":{"kind":"Name","value":"blue"}},{"kind":"Field","name":{"kind":"Name","value":"brightness"}},{"kind":"Field","name":{"kind":"Name","value":"animationSpeed"}}]}}]} as unknown as DocumentNode<GetLightingConfigQuery, GetLightingConfigQueryVariables>;
export const SetLightingConfigDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"SetLightingConfig"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"config"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"LightingConfigInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"sendLightingConfig"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"config"},"value":{"kind":"Variable","name":{"kind":"Name","value":"config"}}}]}]}}]} as unknown as DocumentNode<SetLightingConfigMutation, SetLightingConfigMutationVariables>;
export const SendLightEventDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"SendLightEvent"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"deviceId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"event"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"LightEventInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"sendLightEvent"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"deviceId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"deviceId"}}},{"kind":"Argument","name":{"kind":"Name","value":"event"},"value":{"kind":"Variable","name":{"kind":"Name","value":"event"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"SmartKnobResponseFragment"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"SmartKnobResponseFragment"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"SmartKnobResponse"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"success"}},{"kind":"Field","name":{"kind":"Name","value":"message"}},{"kind":"Field","name":{"kind":"Name","value":"error"}}]}}]} as unknown as DocumentNode<SendLightEventMutation, SendLightEventMutationVariables>;
export const GetMotorConfigDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetMotorConfig"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"deviceId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"currentMotorConfig"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"deviceId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"deviceId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"MotorConfigFragment"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"MotorConfigFragment"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"MotorConfig"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"description"}},{"kind":"Field","name":{"kind":"Name","value":"isActive"}},{"kind":"Field","name":{"kind":"Name","value":"enabled"}},{"kind":"Field","name":{"kind":"Name","value":"maxTorque"}},{"kind":"Field","name":{"kind":"Name","value":"velocityLimit"}},{"kind":"Field","name":{"kind":"Name","value":"pidGains"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"kp"}},{"kind":"Field","name":{"kind":"Name","value":"ki"}},{"kind":"Field","name":{"kind":"Name","value":"kd"}}]}},{"kind":"Field","name":{"kind":"Name","value":"calibrationStatus"}}]}}]} as unknown as DocumentNode<GetMotorConfigQuery, GetMotorConfigQueryVariables>;
export const SetMotorConfigDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"SetMotorConfig"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"config"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"MotorConfigInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"sendMotorConfig"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"config"},"value":{"kind":"Variable","name":{"kind":"Name","value":"config"}}}]}]}}]} as unknown as DocumentNode<SetMotorConfigMutation, SetMotorConfigMutationVariables>;
export const GetTemperatureConfigDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetTemperatureConfig"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"deviceId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"currentTemperatureConfig"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"deviceId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"deviceId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"TemperatureConfigFragment"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"TemperatureConfigFragment"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"TemperatureConfig"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"description"}},{"kind":"Field","name":{"kind":"Name","value":"isActive"}},{"kind":"Field","name":{"kind":"Name","value":"warningTemp"}},{"kind":"Field","name":{"kind":"Name","value":"criticalTemp"}},{"kind":"Field","name":{"kind":"Name","value":"autoShutdown"}}]}}]} as unknown as DocumentNode<GetTemperatureConfigQuery, GetTemperatureConfigQueryVariables>;
export const SetTemperatureConfigDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"SetTemperatureConfig"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"config"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"TemperatureConfigInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"sendTemperatureConfig"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"config"},"value":{"kind":"Variable","name":{"kind":"Name","value":"config"}}}]}]}}]} as unknown as DocumentNode<SetTemperatureConfigMutation, SetTemperatureConfigMutationVariables>;
export const EventsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"subscription","name":{"kind":"Name","value":"Events"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"event"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"EventFragment"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"DetentReachedEventFragment"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"DetentReachedEvent"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"configId"}},{"kind":"Field","name":{"kind":"Name","value":"angle"}},{"kind":"Field","name":{"kind":"Name","value":"globalAngle"}},{"kind":"Field","name":{"kind":"Name","value":"itemIndex"}},{"kind":"Field","name":{"kind":"Name","value":"prevItemIndex"}},{"kind":"Field","name":{"kind":"Name","value":"rotationDirection"}},{"kind":"Field","name":{"kind":"Name","value":"anglePastItem"}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"AngleChangeEventFragment"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"AngleChangeEvent"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"configId"}},{"kind":"Field","name":{"kind":"Name","value":"timestamp"}},{"kind":"Field","name":{"kind":"Name","value":"deviceId"}},{"kind":"Field","name":{"kind":"Name","value":"type"}},{"kind":"Field","name":{"kind":"Name","value":"angle"}},{"kind":"Field","name":{"kind":"Name","value":"globalAngle"}},{"kind":"Field","name":{"kind":"Name","value":"eventType"}},{"kind":"Field","name":{"kind":"Name","value":"itemIndex"}},{"kind":"Field","name":{"kind":"Name","value":"prevItemIndex"}},{"kind":"Field","name":{"kind":"Name","value":"rotationDirection"}},{"kind":"Field","name":{"kind":"Name","value":"anglePastItem"}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"TemperatureChangeEventFragment"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"TemperatureChangeEvent"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"timestamp"}},{"kind":"Field","name":{"kind":"Name","value":"deviceId"}},{"kind":"Field","name":{"kind":"Name","value":"type"}},{"kind":"Field","name":{"kind":"Name","value":"temperature"}},{"kind":"Field","name":{"kind":"Name","value":"state"}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"EndStopReachedEventFragment"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"EndStopReachedEvent"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"configId"}},{"kind":"Field","name":{"kind":"Name","value":"timestamp"}},{"kind":"Field","name":{"kind":"Name","value":"deviceId"}},{"kind":"Field","name":{"kind":"Name","value":"type"}},{"kind":"Field","name":{"kind":"Name","value":"angle"}},{"kind":"Field","name":{"kind":"Name","value":"globalAngle"}},{"kind":"Field","name":{"kind":"Name","value":"itemIndex"}},{"kind":"Field","name":{"kind":"Name","value":"prevItemIndex"}},{"kind":"Field","name":{"kind":"Name","value":"rotationDirection"}},{"kind":"Field","name":{"kind":"Name","value":"anglePastItem"}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"MotorCalibrationEventFragment"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"MotorCalibrationEvent"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"timestamp"}},{"kind":"Field","name":{"kind":"Name","value":"deviceId"}},{"kind":"Field","name":{"kind":"Name","value":"type"}},{"kind":"Field","name":{"kind":"Name","value":"state"}},{"kind":"Field","name":{"kind":"Name","value":"progress"}},{"kind":"Field","name":{"kind":"Name","value":"errorMessage"}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"SensorTestEventFragment"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"SensorTestEvent"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"timestamp"}},{"kind":"Field","name":{"kind":"Name","value":"deviceId"}},{"kind":"Field","name":{"kind":"Name","value":"type"}},{"kind":"Field","name":{"kind":"Name","value":"state"}},{"kind":"Field","name":{"kind":"Name","value":"sensorWorking"}},{"kind":"Field","name":{"kind":"Name","value":"errorMessage"}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"SnapPointReachedEventFragment"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"SnapPointReachedEvent"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"timestamp"}},{"kind":"Field","name":{"kind":"Name","value":"deviceId"}},{"kind":"Field","name":{"kind":"Name","value":"type"}},{"kind":"Field","name":{"kind":"Name","value":"angle"}},{"kind":"Field","name":{"kind":"Name","value":"globalAngle"}},{"kind":"Field","name":{"kind":"Name","value":"itemIndex"}},{"kind":"Field","name":{"kind":"Name","value":"prevItemIndex"}},{"kind":"Field","name":{"kind":"Name","value":"rotationDirection"}},{"kind":"Field","name":{"kind":"Name","value":"anglePastItem"}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"SystemStartupEventFragment"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"SystemStartupEvent"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"timestamp"}},{"kind":"Field","name":{"kind":"Name","value":"deviceId"}},{"kind":"Field","name":{"kind":"Name","value":"type"}},{"kind":"Field","name":{"kind":"Name","value":"systemReady"}},{"kind":"Field","name":{"kind":"Name","value":"motorInitialized"}},{"kind":"Field","name":{"kind":"Name","value":"sensorInitialized"}},{"kind":"Field","name":{"kind":"Name","value":"temperatureSensorReady"}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"TMCStatusEventFragment"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"TMCStatusEvent"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"timestamp"}},{"kind":"Field","name":{"kind":"Name","value":"deviceId"}},{"kind":"Field","name":{"kind":"Name","value":"type"}},{"kind":"Field","name":{"kind":"Name","value":"status"}},{"kind":"Field","name":{"kind":"Name","value":"faultCode"}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"HapticsConfiguredEventFragment"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"HapticsConfiguredEvent"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"timestamp"}},{"kind":"Field","name":{"kind":"Name","value":"deviceId"}},{"kind":"Field","name":{"kind":"Name","value":"type"}},{"kind":"Field","name":{"kind":"Name","value":"configId"}},{"kind":"Field","name":{"kind":"Name","value":"angle"}},{"kind":"Field","name":{"kind":"Name","value":"detentCount"}},{"kind":"Field","name":{"kind":"Name","value":"strength"}},{"kind":"Field","name":{"kind":"Name","value":"snapDetents"}},{"kind":"Field","name":{"kind":"Name","value":"firstEndStop"}},{"kind":"Field","name":{"kind":"Name","value":"secondEndStop"}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"EventFragment"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Event"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"timestamp"}},{"kind":"Field","name":{"kind":"Name","value":"deviceId"}},{"kind":"FragmentSpread","name":{"kind":"Name","value":"DetentReachedEventFragment"}},{"kind":"FragmentSpread","name":{"kind":"Name","value":"AngleChangeEventFragment"}},{"kind":"FragmentSpread","name":{"kind":"Name","value":"TemperatureChangeEventFragment"}},{"kind":"FragmentSpread","name":{"kind":"Name","value":"EndStopReachedEventFragment"}},{"kind":"FragmentSpread","name":{"kind":"Name","value":"MotorCalibrationEventFragment"}},{"kind":"FragmentSpread","name":{"kind":"Name","value":"SensorTestEventFragment"}},{"kind":"FragmentSpread","name":{"kind":"Name","value":"SnapPointReachedEventFragment"}},{"kind":"FragmentSpread","name":{"kind":"Name","value":"SystemStartupEventFragment"}},{"kind":"FragmentSpread","name":{"kind":"Name","value":"TMCStatusEventFragment"}},{"kind":"FragmentSpread","name":{"kind":"Name","value":"HapticsConfiguredEventFragment"}}]}}]} as unknown as DocumentNode<EventsSubscription, EventsSubscriptionVariables>;
export const SendHapticEventDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"SendHapticEvent"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"deviceId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"event"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"HapticEventInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"sendHapticEvent"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"deviceId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"deviceId"}}},{"kind":"Argument","name":{"kind":"Name","value":"event"},"value":{"kind":"Variable","name":{"kind":"Name","value":"event"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"SmartKnobResponseFragment"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"SmartKnobResponseFragment"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"SmartKnobResponse"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"success"}},{"kind":"Field","name":{"kind":"Name","value":"message"}},{"kind":"Field","name":{"kind":"Name","value":"error"}}]}}]} as unknown as DocumentNode<SendHapticEventMutation, SendHapticEventMutationVariables>;
export const GetHapticsConfigDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetHapticsConfig"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"deviceId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"currentHapticsConfig"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"deviceId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"deviceId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"HapticsConfigFragment"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"HapticsConfigFragment"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"HapticsConfig"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"description"}},{"kind":"Field","name":{"kind":"Name","value":"isActive"}},{"kind":"Field","name":{"kind":"Name","value":"angle"}},{"kind":"Field","name":{"kind":"Name","value":"detentCount"}},{"kind":"Field","name":{"kind":"Name","value":"snapDetents"}},{"kind":"Field","name":{"kind":"Name","value":"strength"}},{"kind":"Field","name":{"kind":"Name","value":"firstEndStop"}},{"kind":"Field","name":{"kind":"Name","value":"secondEndStop"}},{"kind":"Field","name":{"kind":"Name","value":"globalAngleRevolutionsOffset"}}]}}]} as unknown as DocumentNode<GetHapticsConfigQuery, GetHapticsConfigQueryVariables>;
export const SetHapticsConfigDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"SetHapticsConfig"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"config"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"HapticsConfigInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"sendHapticsConfig"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"config"},"value":{"kind":"Variable","name":{"kind":"Name","value":"config"}}}]}]}}]} as unknown as DocumentNode<SetHapticsConfigMutation, SetHapticsConfigMutationVariables>;