import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
import * as ApolloReactHooks from '@apollo/client/react';
export type Maybe<T> = T | null;
export type InputMaybe<T> = Maybe<T>;
export type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
export type MakeOptional<T, K extends keyof T> = Omit<T, K> & { [SubKey in K]?: Maybe<T[SubKey]> };
export type MakeMaybe<T, K extends keyof T> = Omit<T, K> & { [SubKey in K]: Maybe<T[SubKey]> };
export type MakeEmpty<T extends { [key: string]: unknown }, K extends keyof T> = { [_ in K]?: never };
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
const defaultOptions = {} as const;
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
  /** Whether the knob is currently out of bounds (past end stops) */
  isOutOfBounds: Scalars['Boolean']['output'];
  /** Current item index (detent/snap/end stop) */
  itemIndex: Scalars['Int']['output'];
  /** Previous item index */
  prevItemIndex: Scalars['Int']['output'];
  /** Rotation direction (-1 for CCW, 1 for CW) */
  rotationDirection: Scalars['Int']['output'];
  /** Whether snap detents are enabled */
  snapDetents: Scalars['Boolean']['output'];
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
  configId: Scalars['String']['output'];
  /** Configuration description */
  description?: Maybe<Scalars['String']['output']>;
  /** Number of detents */
  detentCount?: Maybe<Scalars['Int']['output']>;
  /** First end stop angle in degrees */
  firstEndStop?: Maybe<Scalars['Float']['output']>;
  /** Additional revolutions for global angle tracking */
  globalAngleRevolutionsOffset?: Maybe<Scalars['Int']['output']>;
  /** Unique identifier for cache normalization */
  id: Scalars['ID']['output'];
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
  /** Configuration identifier (max 10 characters) */
  configId?: InputMaybe<Scalars['String']['input']>;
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

/** Response for haptics configuration operations */
export type HapticsConfigResponse = {
  __typename?: 'HapticsConfigResponse';
  /** Applied configuration (null if failed) */
  config?: Maybe<HapticsConfig>;
  /** Configuration ID from device */
  configId: Scalars['String']['output'];
  /** Response message */
  message?: Maybe<Scalars['String']['output']>;
  /** Operation success status */
  success: Scalars['Boolean']['output'];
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

export type HeartbeatEvent = {
  __typename?: 'HeartbeatEvent';
  bootId: Scalars['Int']['output'];
  deviceId: Scalars['String']['output'];
  id: Scalars['ID']['output'];
  timestamp: Scalars['DateTime']['output'];
  uptimeMs: Scalars['Int']['output'];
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
  sendHapticsConfig: HapticsConfigResponse;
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

export type ReadyAckEvent = {
  __typename?: 'ReadyAckEvent';
  deviceId: Scalars['String']['output'];
  id: Scalars['ID']['output'];
  timestamp: Scalars['DateTime']['output'];
};

export type ReadyBeaconEvent = {
  __typename?: 'ReadyBeaconEvent';
  bootId: Scalars['Int']['output'];
  deviceId: Scalars['String']['output'];
  id: Scalars['ID']['output'];
  nonce: Scalars['Int']['output'];
  timestamp: Scalars['DateTime']['output'];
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

export enum ServiceGroup {
  Communication = 'COMMUNICATION',
  Haptics = 'HAPTICS',
  Lighting = 'LIGHTING',
  Monitor = 'MONITOR'
}

export type ServiceStateChangeEvent = {
  __typename?: 'ServiceStateChangeEvent';
  deviceId: Scalars['String']['output'];
  faultCode?: Maybe<Scalars['Int']['output']>;
  group: ServiceGroup;
  id: Scalars['ID']['output'];
  status: ServiceStatus;
  timestamp: Scalars['DateTime']['output'];
};

export enum ServiceStatus {
  Fault = 'FAULT',
  Running = 'RUNNING',
  Standby = 'STANDBY',
  Starting = 'STARTING',
  Stopped = 'STOPPED',
  Stopping = 'STOPPING'
}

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
  /** System lifecycle/health events */
  systemEvent: SystemEvent;
};


export type SubscriptionEventArgs = {
  deviceId?: InputMaybe<Scalars['String']['input']>;
  types?: InputMaybe<Array<InputMaybe<EventType>>>;
};


export type SubscriptionSystemEventArgs = {
  deviceId?: InputMaybe<Scalars['String']['input']>;
};

/** System lifecycle/health event types */
export type SystemEvent = HeartbeatEvent | ReadyAckEvent | ReadyBeaconEvent | ServiceStateChangeEvent;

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

export type SmartKnobStatusFragmentFragment = { __typename?: 'SmartKnobStatus', connected: boolean, currentAngle: number, globalAngle: number, temperature: number, temperatureStatus: string, motorEnabled: boolean, systemReady: boolean, lastEventTime?: any | null };

export type GetDeviceStatusQueryVariables = Exact<{
  deviceId: Scalars['String']['input'];
}>;


export type GetDeviceStatusQuery = { __typename?: 'Query', smartKnobStatus: { __typename?: 'SmartKnobStatus', connected: boolean, currentAngle: number, globalAngle: number, temperature: number, temperatureStatus: string, motorEnabled: boolean, systemReady: boolean, lastEventTime?: any | null } };

export type ConnectDeviceMutationVariables = Exact<{
  deviceId: Scalars['String']['input'];
  port: Scalars['String']['input'];
  baudRate?: InputMaybe<Scalars['Int']['input']>;
}>;


export type ConnectDeviceMutation = { __typename?: 'Mutation', connectSmartKnob: { __typename?: 'SmartKnobResponse', success: boolean, message?: string | null, error?: string | null } };

export type DisconnectDeviceMutationVariables = Exact<{
  deviceId: Scalars['String']['input'];
}>;


export type DisconnectDeviceMutation = { __typename?: 'Mutation', disconnectSmartKnob: { __typename?: 'SmartKnobResponse', success: boolean, message?: string | null, error?: string | null } };

export type ResetDeviceMutationVariables = Exact<{
  deviceId: Scalars['String']['input'];
}>;


export type ResetDeviceMutation = { __typename?: 'Mutation', resetSmartKnob: { __typename?: 'SmartKnobResponse', success: boolean, message?: string | null, error?: string | null } };

export type SetMotorEnabledMutationVariables = Exact<{
  deviceId: Scalars['String']['input'];
  enabled: Scalars['Boolean']['input'];
}>;


export type SetMotorEnabledMutation = { __typename?: 'Mutation', setMotorEnabled: { __typename?: 'SmartKnobResponse', success: boolean, message?: string | null, error?: string | null } };

export type StartMotorCalibrationMutationVariables = Exact<{ [key: string]: never; }>;


export type StartMotorCalibrationMutation = { __typename?: 'Mutation', startMotorCalibration: boolean };

export type SetMotorTorqueLimitMutationVariables = Exact<{
  deviceId: Scalars['String']['input'];
  maxTorque: Scalars['Float']['input'];
}>;


export type SetMotorTorqueLimitMutation = { __typename?: 'Mutation', setMotorTorqueLimit: { __typename?: 'SmartKnobResponse', success: boolean, message?: string | null, error?: string | null } };

export type StartSensorTestMutationVariables = Exact<{
  deviceId: Scalars['String']['input'];
}>;


export type StartSensorTestMutation = { __typename?: 'Mutation', startSensorTest: { __typename?: 'SmartKnobResponse', success: boolean, message?: string | null, error?: string | null } };

export type GetDeviceInfoMutationVariables = Exact<{
  deviceId: Scalars['String']['input'];
}>;


export type GetDeviceInfoMutation = { __typename?: 'Mutation', getDeviceInfo: { __typename?: 'SmartKnobResponse', success: boolean, message?: string | null, error?: string | null } };

export type LightingConfigFragmentFragment = { __typename?: 'LightingConfig', name: string, description?: string | null, isActive: boolean, mode: number, red: number, green: number, blue: number, brightness: number, animationSpeed: number };

export type GetLightingConfigQueryVariables = Exact<{
  deviceId: Scalars['String']['input'];
}>;


export type GetLightingConfigQuery = { __typename?: 'Query', currentLightingConfig?: { __typename?: 'LightingConfig', name: string, description?: string | null, isActive: boolean, mode: number, red: number, green: number, blue: number, brightness: number, animationSpeed: number } | null };

export type SetLightingConfigMutationVariables = Exact<{
  config: LightingConfigInput;
}>;


export type SetLightingConfigMutation = { __typename?: 'Mutation', sendLightingConfig: boolean };

export type SendLightEventMutationVariables = Exact<{
  deviceId: Scalars['String']['input'];
  event: LightEventInput;
}>;


export type SendLightEventMutation = { __typename?: 'Mutation', sendLightEvent: { __typename?: 'SmartKnobResponse', success: boolean, message?: string | null, error?: string | null } };

export type MotorConfigFragmentFragment = { __typename?: 'MotorConfig', name: string, description?: string | null, isActive: boolean, enabled: boolean, maxTorque: number, velocityLimit: number, calibrationStatus: CalibrationStatus, pidGains?: { __typename?: 'PIDGains', kp: number, ki: number, kd: number } | null };

export type GetMotorConfigQueryVariables = Exact<{
  deviceId: Scalars['String']['input'];
}>;


export type GetMotorConfigQuery = { __typename?: 'Query', currentMotorConfig?: { __typename?: 'MotorConfig', name: string, description?: string | null, isActive: boolean, enabled: boolean, maxTorque: number, velocityLimit: number, calibrationStatus: CalibrationStatus, pidGains?: { __typename?: 'PIDGains', kp: number, ki: number, kd: number } | null } | null };

export type SetMotorConfigMutationVariables = Exact<{
  config: MotorConfigInput;
}>;


export type SetMotorConfigMutation = { __typename?: 'Mutation', sendMotorConfig: boolean };

export type TemperatureConfigFragmentFragment = { __typename?: 'TemperatureConfig', name: string, description?: string | null, isActive: boolean, warningTemp: number, criticalTemp: number, autoShutdown: boolean };

export type GetTemperatureConfigQueryVariables = Exact<{
  deviceId: Scalars['String']['input'];
}>;


export type GetTemperatureConfigQuery = { __typename?: 'Query', currentTemperatureConfig?: { __typename?: 'TemperatureConfig', name: string, description?: string | null, isActive: boolean, warningTemp: number, criticalTemp: number, autoShutdown: boolean } | null };

export type SetTemperatureConfigMutationVariables = Exact<{
  config: TemperatureConfigInput;
}>;


export type SetTemperatureConfigMutation = { __typename?: 'Mutation', sendTemperatureConfig: boolean };

export type DetentReachedEventFragmentFragment = { __typename?: 'DetentReachedEvent', configId: string, angle: number, globalAngle: number, itemIndex: number, prevItemIndex: number, rotationDirection: number, anglePastItem: number };

export type AngleChangeEventFragmentFragment = { __typename?: 'AngleChangeEvent', id: string, configId: string, timestamp: any, deviceId: string, type: EventType, angle: number, globalAngle: number, eventType: number, itemIndex: number, prevItemIndex: number, rotationDirection: number, anglePastItem: number };

export type TemperatureChangeEventFragmentFragment = { __typename?: 'TemperatureChangeEvent', id: string, timestamp: any, deviceId: string, type: EventType, temperature: number, state: number };

export type EndStopReachedEventFragmentFragment = { __typename?: 'EndStopReachedEvent', id: string, configId: string, timestamp: any, deviceId: string, type: EventType, angle: number, globalAngle: number, itemIndex: number, prevItemIndex: number, rotationDirection: number, anglePastItem: number };

export type MotorCalibrationEventFragmentFragment = { __typename?: 'MotorCalibrationEvent', id: string, timestamp: any, deviceId: string, type: EventType, state: number, progress: number, errorMessage?: string | null };

export type SensorTestEventFragmentFragment = { __typename?: 'SensorTestEvent', id: string, timestamp: any, deviceId: string, type: EventType, state: number, sensorWorking: boolean, errorMessage?: string | null };

export type SnapPointReachedEventFragmentFragment = { __typename?: 'SnapPointReachedEvent', id: string, timestamp: any, deviceId: string, type: EventType, angle: number, globalAngle: number, itemIndex: number, prevItemIndex: number, rotationDirection: number, anglePastItem: number };

export type SystemStartupEventFragmentFragment = { __typename?: 'SystemStartupEvent', id: string, timestamp: any, deviceId: string, type: EventType, systemReady: boolean, motorInitialized: boolean, sensorInitialized: boolean, temperatureSensorReady: boolean };

export type TmcStatusEventFragmentFragment = { __typename?: 'TMCStatusEvent', id: string, timestamp: any, deviceId: string, type: EventType, status: number, faultCode?: number | null };

export type HapticsConfiguredEventFragmentFragment = { __typename?: 'HapticsConfiguredEvent', id: string, timestamp: any, deviceId: string, type: EventType, configId: string, angle: number, detentCount: number, strength: number, snapDetents: boolean, firstEndStop?: number | null, secondEndStop?: number | null };

type EventFragment_AngleChangeEvent_Fragment = { __typename?: 'AngleChangeEvent', id: string, timestamp: any, deviceId: string, configId: string, type: EventType, angle: number, globalAngle: number, eventType: number, itemIndex: number, prevItemIndex: number, rotationDirection: number, anglePastItem: number };

type EventFragment_DetentReachedEvent_Fragment = { __typename?: 'DetentReachedEvent', id: string, timestamp: any, deviceId: string, configId: string, angle: number, globalAngle: number, itemIndex: number, prevItemIndex: number, rotationDirection: number, anglePastItem: number };

type EventFragment_EndStopReachedEvent_Fragment = { __typename?: 'EndStopReachedEvent', id: string, timestamp: any, deviceId: string, configId: string, type: EventType, angle: number, globalAngle: number, itemIndex: number, prevItemIndex: number, rotationDirection: number, anglePastItem: number };

type EventFragment_HapticsConfiguredEvent_Fragment = { __typename?: 'HapticsConfiguredEvent', id: string, timestamp: any, deviceId: string, type: EventType, configId: string, angle: number, detentCount: number, strength: number, snapDetents: boolean, firstEndStop?: number | null, secondEndStop?: number | null };

type EventFragment_MotorCalibrationCompletedEvent_Fragment = { __typename?: 'MotorCalibrationCompletedEvent', id: string, timestamp: any, deviceId: string };

type EventFragment_MotorCalibrationEvent_Fragment = { __typename?: 'MotorCalibrationEvent', id: string, timestamp: any, deviceId: string, type: EventType, state: number, progress: number, errorMessage?: string | null };

type EventFragment_MotorCalibrationStartedEvent_Fragment = { __typename?: 'MotorCalibrationStartedEvent', id: string, timestamp: any, deviceId: string };

type EventFragment_SensorTestCompletedEvent_Fragment = { __typename?: 'SensorTestCompletedEvent', id: string, timestamp: any, deviceId: string };

type EventFragment_SensorTestEvent_Fragment = { __typename?: 'SensorTestEvent', id: string, timestamp: any, deviceId: string, type: EventType, state: number, sensorWorking: boolean, errorMessage?: string | null };

type EventFragment_SensorTestStartedEvent_Fragment = { __typename?: 'SensorTestStartedEvent', id: string, timestamp: any, deviceId: string };

type EventFragment_SnapPointReachedEvent_Fragment = { __typename?: 'SnapPointReachedEvent', id: string, timestamp: any, deviceId: string, type: EventType, angle: number, globalAngle: number, itemIndex: number, prevItemIndex: number, rotationDirection: number, anglePastItem: number };

type EventFragment_SystemStartupEvent_Fragment = { __typename?: 'SystemStartupEvent', id: string, timestamp: any, deviceId: string, type: EventType, systemReady: boolean, motorInitialized: boolean, sensorInitialized: boolean, temperatureSensorReady: boolean };

type EventFragment_TmcStatusEvent_Fragment = { __typename?: 'TMCStatusEvent', id: string, timestamp: any, deviceId: string, type: EventType, status: number, faultCode?: number | null };

type EventFragment_TemperatureChangeEvent_Fragment = { __typename?: 'TemperatureChangeEvent', id: string, timestamp: any, deviceId: string, type: EventType, temperature: number, state: number };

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
    | { __typename?: 'AngleChangeEvent', id: string, timestamp: any, deviceId: string, configId: string, type: EventType, angle: number, globalAngle: number, eventType: number, itemIndex: number, prevItemIndex: number, rotationDirection: number, anglePastItem: number }
    | { __typename?: 'DetentReachedEvent', id: string, timestamp: any, deviceId: string, configId: string, angle: number, globalAngle: number, itemIndex: number, prevItemIndex: number, rotationDirection: number, anglePastItem: number }
    | { __typename?: 'EndStopReachedEvent', id: string, timestamp: any, deviceId: string, configId: string, type: EventType, angle: number, globalAngle: number, itemIndex: number, prevItemIndex: number, rotationDirection: number, anglePastItem: number }
    | { __typename?: 'HapticsConfiguredEvent', id: string, timestamp: any, deviceId: string, type: EventType, configId: string, angle: number, detentCount: number, strength: number, snapDetents: boolean, firstEndStop?: number | null, secondEndStop?: number | null }
    | { __typename?: 'MotorCalibrationCompletedEvent', id: string, timestamp: any, deviceId: string }
    | { __typename?: 'MotorCalibrationEvent', id: string, timestamp: any, deviceId: string, type: EventType, state: number, progress: number, errorMessage?: string | null }
    | { __typename?: 'MotorCalibrationStartedEvent', id: string, timestamp: any, deviceId: string }
    | { __typename?: 'SensorTestCompletedEvent', id: string, timestamp: any, deviceId: string }
    | { __typename?: 'SensorTestEvent', id: string, timestamp: any, deviceId: string, type: EventType, state: number, sensorWorking: boolean, errorMessage?: string | null }
    | { __typename?: 'SensorTestStartedEvent', id: string, timestamp: any, deviceId: string }
    | { __typename?: 'SnapPointReachedEvent', id: string, timestamp: any, deviceId: string, type: EventType, angle: number, globalAngle: number, itemIndex: number, prevItemIndex: number, rotationDirection: number, anglePastItem: number }
    | { __typename?: 'SystemStartupEvent', id: string, timestamp: any, deviceId: string, type: EventType, systemReady: boolean, motorInitialized: boolean, sensorInitialized: boolean, temperatureSensorReady: boolean }
    | { __typename?: 'TMCStatusEvent', id: string, timestamp: any, deviceId: string, type: EventType, status: number, faultCode?: number | null }
    | { __typename?: 'TemperatureChangeEvent', id: string, timestamp: any, deviceId: string, type: EventType, temperature: number, state: number }
   };

export type SmartKnobResponseFragmentFragment = { __typename?: 'SmartKnobResponse', success: boolean, message?: string | null, error?: string | null };

export type HapticsConfigFragmentFragment = { __typename?: 'HapticsConfig', id: string, name: string, description?: string | null, isActive: boolean, configId: string, angle: number, detentCount?: number | null, snapDetents?: boolean | null, strength?: number | null, firstEndStop?: number | null, secondEndStop?: number | null, globalAngleRevolutionsOffset?: number | null };

export type SendHapticEventMutationVariables = Exact<{
  deviceId: Scalars['String']['input'];
  event: HapticEventInput;
}>;


export type SendHapticEventMutation = { __typename?: 'Mutation', sendHapticEvent: { __typename?: 'SmartKnobResponse', success: boolean, message?: string | null, error?: string | null } };

export type GetHapticsConfigQueryVariables = Exact<{
  deviceId: Scalars['String']['input'];
}>;


export type GetHapticsConfigQuery = { __typename?: 'Query', currentHapticsConfig?: { __typename?: 'HapticsConfig', id: string, name: string, description?: string | null, isActive: boolean, configId: string, angle: number, detentCount?: number | null, snapDetents?: boolean | null, strength?: number | null, firstEndStop?: number | null, secondEndStop?: number | null, globalAngleRevolutionsOffset?: number | null } | null };

export type SetHapticsConfigMutationVariables = Exact<{
  config: HapticsConfigInput;
}>;


export type SetHapticsConfigMutation = { __typename?: 'Mutation', sendHapticsConfig: { __typename?: 'HapticsConfigResponse', success: boolean, configId: string, message?: string | null, config?: { __typename?: 'HapticsConfig', id: string, name: string, description?: string | null, isActive: boolean, configId: string, angle: number, detentCount?: number | null, snapDetents?: boolean | null, strength?: number | null, firstEndStop?: number | null, secondEndStop?: number | null, globalAngleRevolutionsOffset?: number | null } | null } };

export const SmartKnobStatusFragmentFragmentDoc = gql`
    fragment SmartKnobStatusFragment on SmartKnobStatus {
  connected
  currentAngle
  globalAngle
  temperature
  temperatureStatus
  motorEnabled
  systemReady
  lastEventTime
}
    `;
export const LightingConfigFragmentFragmentDoc = gql`
    fragment LightingConfigFragment on LightingConfig {
  name
  description
  isActive
  mode
  red
  green
  blue
  brightness
  animationSpeed
}
    `;
export const MotorConfigFragmentFragmentDoc = gql`
    fragment MotorConfigFragment on MotorConfig {
  name
  description
  isActive
  enabled
  maxTorque
  velocityLimit
  pidGains {
    kp
    ki
    kd
  }
  calibrationStatus
}
    `;
export const TemperatureConfigFragmentFragmentDoc = gql`
    fragment TemperatureConfigFragment on TemperatureConfig {
  name
  description
  isActive
  warningTemp
  criticalTemp
  autoShutdown
}
    `;
export const DetentReachedEventFragmentFragmentDoc = gql`
    fragment DetentReachedEventFragment on DetentReachedEvent {
  configId
  angle
  globalAngle
  itemIndex
  prevItemIndex
  rotationDirection
  anglePastItem
}
    `;
export const AngleChangeEventFragmentFragmentDoc = gql`
    fragment AngleChangeEventFragment on AngleChangeEvent {
  id
  configId
  timestamp
  deviceId
  type
  angle
  globalAngle
  eventType
  itemIndex
  prevItemIndex
  rotationDirection
  anglePastItem
}
    `;
export const TemperatureChangeEventFragmentFragmentDoc = gql`
    fragment TemperatureChangeEventFragment on TemperatureChangeEvent {
  id
  timestamp
  deviceId
  type
  temperature
  state
}
    `;
export const EndStopReachedEventFragmentFragmentDoc = gql`
    fragment EndStopReachedEventFragment on EndStopReachedEvent {
  id
  configId
  timestamp
  deviceId
  type
  angle
  globalAngle
  itemIndex
  prevItemIndex
  rotationDirection
  anglePastItem
}
    `;
export const MotorCalibrationEventFragmentFragmentDoc = gql`
    fragment MotorCalibrationEventFragment on MotorCalibrationEvent {
  id
  timestamp
  deviceId
  type
  state
  progress
  errorMessage
}
    `;
export const SensorTestEventFragmentFragmentDoc = gql`
    fragment SensorTestEventFragment on SensorTestEvent {
  id
  timestamp
  deviceId
  type
  state
  sensorWorking
  errorMessage
}
    `;
export const SnapPointReachedEventFragmentFragmentDoc = gql`
    fragment SnapPointReachedEventFragment on SnapPointReachedEvent {
  id
  timestamp
  deviceId
  type
  angle
  globalAngle
  itemIndex
  prevItemIndex
  rotationDirection
  anglePastItem
}
    `;
export const SystemStartupEventFragmentFragmentDoc = gql`
    fragment SystemStartupEventFragment on SystemStartupEvent {
  id
  timestamp
  deviceId
  type
  systemReady
  motorInitialized
  sensorInitialized
  temperatureSensorReady
}
    `;
export const TmcStatusEventFragmentFragmentDoc = gql`
    fragment TMCStatusEventFragment on TMCStatusEvent {
  id
  timestamp
  deviceId
  type
  status
  faultCode
}
    `;
export const HapticsConfiguredEventFragmentFragmentDoc = gql`
    fragment HapticsConfiguredEventFragment on HapticsConfiguredEvent {
  id
  timestamp
  deviceId
  type
  configId
  angle
  detentCount
  strength
  snapDetents
  firstEndStop
  secondEndStop
}
    `;
export const EventFragmentFragmentDoc = gql`
    fragment EventFragment on Event {
  id
  timestamp
  deviceId
  ...DetentReachedEventFragment
  ...AngleChangeEventFragment
  ...TemperatureChangeEventFragment
  ...EndStopReachedEventFragment
  ...MotorCalibrationEventFragment
  ...SensorTestEventFragment
  ...SnapPointReachedEventFragment
  ...SystemStartupEventFragment
  ...TMCStatusEventFragment
  ...HapticsConfiguredEventFragment
}
    `;
export const SmartKnobResponseFragmentFragmentDoc = gql`
    fragment SmartKnobResponseFragment on SmartKnobResponse {
  success
  message
  error
}
    `;
export const HapticsConfigFragmentFragmentDoc = gql`
    fragment HapticsConfigFragment on HapticsConfig {
  id
  name
  description
  isActive
  configId
  angle
  detentCount
  snapDetents
  strength
  firstEndStop
  secondEndStop
  globalAngleRevolutionsOffset
}
    `;
export const GetDeviceStatusDocument = gql`
    query GetDeviceStatus($deviceId: String!) {
  smartKnobStatus(deviceId: $deviceId) {
    ...SmartKnobStatusFragment
  }
}
    ${SmartKnobStatusFragmentFragmentDoc}`;

/**
 * __useGetDeviceStatusQuery__
 *
 * To run a query within a React component, call `useGetDeviceStatusQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetDeviceStatusQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetDeviceStatusQuery({
 *   variables: {
 *      deviceId: // value for 'deviceId'
 *   },
 * });
 */
export function useGetDeviceStatusQuery(baseOptions: ApolloReactHooks.QueryHookOptions<GetDeviceStatusQuery, GetDeviceStatusQueryVariables> & ({ variables: GetDeviceStatusQueryVariables; skip?: boolean; } | { skip: boolean; }) ) {
        const options = {...defaultOptions, ...baseOptions}
        return ApolloReactHooks.useQuery<GetDeviceStatusQuery, GetDeviceStatusQueryVariables>(GetDeviceStatusDocument, options);
      }
export function useGetDeviceStatusLazyQuery(baseOptions?: ApolloReactHooks.LazyQueryHookOptions<GetDeviceStatusQuery, GetDeviceStatusQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return ApolloReactHooks.useLazyQuery<GetDeviceStatusQuery, GetDeviceStatusQueryVariables>(GetDeviceStatusDocument, options);
        }
export function useGetDeviceStatusSuspenseQuery(baseOptions?: ApolloReactHooks.SkipToken | ApolloReactHooks.SuspenseQueryHookOptions<GetDeviceStatusQuery, GetDeviceStatusQueryVariables>) {
          const options = baseOptions === ApolloReactHooks.skipToken ? baseOptions : {...defaultOptions, ...baseOptions}
          return ApolloReactHooks.useSuspenseQuery<GetDeviceStatusQuery, GetDeviceStatusQueryVariables>(GetDeviceStatusDocument, options);
        }
export type GetDeviceStatusQueryHookResult = ReturnType<typeof useGetDeviceStatusQuery>;
export type GetDeviceStatusLazyQueryHookResult = ReturnType<typeof useGetDeviceStatusLazyQuery>;
export type GetDeviceStatusSuspenseQueryHookResult = ReturnType<typeof useGetDeviceStatusSuspenseQuery>;
export type GetDeviceStatusQueryResult = Apollo.QueryResult<GetDeviceStatusQuery, GetDeviceStatusQueryVariables>;
export const ConnectDeviceDocument = gql`
    mutation ConnectDevice($deviceId: String!, $port: String!, $baudRate: Int) {
  connectSmartKnob(deviceId: $deviceId, port: $port, baudRate: $baudRate) {
    ...SmartKnobResponseFragment
  }
}
    ${SmartKnobResponseFragmentFragmentDoc}`;
export type ConnectDeviceMutationFn = Apollo.MutationFunction<ConnectDeviceMutation, ConnectDeviceMutationVariables>;

/**
 * __useConnectDeviceMutation__
 *
 * To run a mutation, you first call `useConnectDeviceMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useConnectDeviceMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [connectDeviceMutation, { data, loading, error }] = useConnectDeviceMutation({
 *   variables: {
 *      deviceId: // value for 'deviceId'
 *      port: // value for 'port'
 *      baudRate: // value for 'baudRate'
 *   },
 * });
 */
export function useConnectDeviceMutation(baseOptions?: ApolloReactHooks.MutationHookOptions<ConnectDeviceMutation, ConnectDeviceMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return ApolloReactHooks.useMutation<ConnectDeviceMutation, ConnectDeviceMutationVariables>(ConnectDeviceDocument, options);
      }
export type ConnectDeviceMutationHookResult = ReturnType<typeof useConnectDeviceMutation>;
export type ConnectDeviceMutationResult = Apollo.MutationResult<ConnectDeviceMutation>;
export type ConnectDeviceMutationOptions = Apollo.BaseMutationOptions<ConnectDeviceMutation, ConnectDeviceMutationVariables>;
export const DisconnectDeviceDocument = gql`
    mutation DisconnectDevice($deviceId: String!) {
  disconnectSmartKnob(deviceId: $deviceId) {
    ...SmartKnobResponseFragment
  }
}
    ${SmartKnobResponseFragmentFragmentDoc}`;
export type DisconnectDeviceMutationFn = Apollo.MutationFunction<DisconnectDeviceMutation, DisconnectDeviceMutationVariables>;

/**
 * __useDisconnectDeviceMutation__
 *
 * To run a mutation, you first call `useDisconnectDeviceMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useDisconnectDeviceMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [disconnectDeviceMutation, { data, loading, error }] = useDisconnectDeviceMutation({
 *   variables: {
 *      deviceId: // value for 'deviceId'
 *   },
 * });
 */
export function useDisconnectDeviceMutation(baseOptions?: ApolloReactHooks.MutationHookOptions<DisconnectDeviceMutation, DisconnectDeviceMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return ApolloReactHooks.useMutation<DisconnectDeviceMutation, DisconnectDeviceMutationVariables>(DisconnectDeviceDocument, options);
      }
export type DisconnectDeviceMutationHookResult = ReturnType<typeof useDisconnectDeviceMutation>;
export type DisconnectDeviceMutationResult = Apollo.MutationResult<DisconnectDeviceMutation>;
export type DisconnectDeviceMutationOptions = Apollo.BaseMutationOptions<DisconnectDeviceMutation, DisconnectDeviceMutationVariables>;
export const ResetDeviceDocument = gql`
    mutation ResetDevice($deviceId: String!) {
  resetSmartKnob(deviceId: $deviceId) {
    ...SmartKnobResponseFragment
  }
}
    ${SmartKnobResponseFragmentFragmentDoc}`;
export type ResetDeviceMutationFn = Apollo.MutationFunction<ResetDeviceMutation, ResetDeviceMutationVariables>;

/**
 * __useResetDeviceMutation__
 *
 * To run a mutation, you first call `useResetDeviceMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useResetDeviceMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [resetDeviceMutation, { data, loading, error }] = useResetDeviceMutation({
 *   variables: {
 *      deviceId: // value for 'deviceId'
 *   },
 * });
 */
export function useResetDeviceMutation(baseOptions?: ApolloReactHooks.MutationHookOptions<ResetDeviceMutation, ResetDeviceMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return ApolloReactHooks.useMutation<ResetDeviceMutation, ResetDeviceMutationVariables>(ResetDeviceDocument, options);
      }
export type ResetDeviceMutationHookResult = ReturnType<typeof useResetDeviceMutation>;
export type ResetDeviceMutationResult = Apollo.MutationResult<ResetDeviceMutation>;
export type ResetDeviceMutationOptions = Apollo.BaseMutationOptions<ResetDeviceMutation, ResetDeviceMutationVariables>;
export const SetMotorEnabledDocument = gql`
    mutation SetMotorEnabled($deviceId: String!, $enabled: Boolean!) {
  setMotorEnabled(deviceId: $deviceId, enabled: $enabled) {
    ...SmartKnobResponseFragment
  }
}
    ${SmartKnobResponseFragmentFragmentDoc}`;
export type SetMotorEnabledMutationFn = Apollo.MutationFunction<SetMotorEnabledMutation, SetMotorEnabledMutationVariables>;

/**
 * __useSetMotorEnabledMutation__
 *
 * To run a mutation, you first call `useSetMotorEnabledMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useSetMotorEnabledMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [setMotorEnabledMutation, { data, loading, error }] = useSetMotorEnabledMutation({
 *   variables: {
 *      deviceId: // value for 'deviceId'
 *      enabled: // value for 'enabled'
 *   },
 * });
 */
export function useSetMotorEnabledMutation(baseOptions?: ApolloReactHooks.MutationHookOptions<SetMotorEnabledMutation, SetMotorEnabledMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return ApolloReactHooks.useMutation<SetMotorEnabledMutation, SetMotorEnabledMutationVariables>(SetMotorEnabledDocument, options);
      }
export type SetMotorEnabledMutationHookResult = ReturnType<typeof useSetMotorEnabledMutation>;
export type SetMotorEnabledMutationResult = Apollo.MutationResult<SetMotorEnabledMutation>;
export type SetMotorEnabledMutationOptions = Apollo.BaseMutationOptions<SetMotorEnabledMutation, SetMotorEnabledMutationVariables>;
export const StartMotorCalibrationDocument = gql`
    mutation StartMotorCalibration {
  startMotorCalibration
}
    `;
export type StartMotorCalibrationMutationFn = Apollo.MutationFunction<StartMotorCalibrationMutation, StartMotorCalibrationMutationVariables>;

/**
 * __useStartMotorCalibrationMutation__
 *
 * To run a mutation, you first call `useStartMotorCalibrationMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useStartMotorCalibrationMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [startMotorCalibrationMutation, { data, loading, error }] = useStartMotorCalibrationMutation({
 *   variables: {
 *   },
 * });
 */
export function useStartMotorCalibrationMutation(baseOptions?: ApolloReactHooks.MutationHookOptions<StartMotorCalibrationMutation, StartMotorCalibrationMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return ApolloReactHooks.useMutation<StartMotorCalibrationMutation, StartMotorCalibrationMutationVariables>(StartMotorCalibrationDocument, options);
      }
export type StartMotorCalibrationMutationHookResult = ReturnType<typeof useStartMotorCalibrationMutation>;
export type StartMotorCalibrationMutationResult = Apollo.MutationResult<StartMotorCalibrationMutation>;
export type StartMotorCalibrationMutationOptions = Apollo.BaseMutationOptions<StartMotorCalibrationMutation, StartMotorCalibrationMutationVariables>;
export const SetMotorTorqueLimitDocument = gql`
    mutation SetMotorTorqueLimit($deviceId: String!, $maxTorque: Float!) {
  setMotorTorqueLimit(deviceId: $deviceId, maxTorque: $maxTorque) {
    ...SmartKnobResponseFragment
  }
}
    ${SmartKnobResponseFragmentFragmentDoc}`;
export type SetMotorTorqueLimitMutationFn = Apollo.MutationFunction<SetMotorTorqueLimitMutation, SetMotorTorqueLimitMutationVariables>;

/**
 * __useSetMotorTorqueLimitMutation__
 *
 * To run a mutation, you first call `useSetMotorTorqueLimitMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useSetMotorTorqueLimitMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [setMotorTorqueLimitMutation, { data, loading, error }] = useSetMotorTorqueLimitMutation({
 *   variables: {
 *      deviceId: // value for 'deviceId'
 *      maxTorque: // value for 'maxTorque'
 *   },
 * });
 */
export function useSetMotorTorqueLimitMutation(baseOptions?: ApolloReactHooks.MutationHookOptions<SetMotorTorqueLimitMutation, SetMotorTorqueLimitMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return ApolloReactHooks.useMutation<SetMotorTorqueLimitMutation, SetMotorTorqueLimitMutationVariables>(SetMotorTorqueLimitDocument, options);
      }
export type SetMotorTorqueLimitMutationHookResult = ReturnType<typeof useSetMotorTorqueLimitMutation>;
export type SetMotorTorqueLimitMutationResult = Apollo.MutationResult<SetMotorTorqueLimitMutation>;
export type SetMotorTorqueLimitMutationOptions = Apollo.BaseMutationOptions<SetMotorTorqueLimitMutation, SetMotorTorqueLimitMutationVariables>;
export const StartSensorTestDocument = gql`
    mutation StartSensorTest($deviceId: String!) {
  startSensorTest(deviceId: $deviceId) {
    ...SmartKnobResponseFragment
  }
}
    ${SmartKnobResponseFragmentFragmentDoc}`;
export type StartSensorTestMutationFn = Apollo.MutationFunction<StartSensorTestMutation, StartSensorTestMutationVariables>;

/**
 * __useStartSensorTestMutation__
 *
 * To run a mutation, you first call `useStartSensorTestMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useStartSensorTestMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [startSensorTestMutation, { data, loading, error }] = useStartSensorTestMutation({
 *   variables: {
 *      deviceId: // value for 'deviceId'
 *   },
 * });
 */
export function useStartSensorTestMutation(baseOptions?: ApolloReactHooks.MutationHookOptions<StartSensorTestMutation, StartSensorTestMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return ApolloReactHooks.useMutation<StartSensorTestMutation, StartSensorTestMutationVariables>(StartSensorTestDocument, options);
      }
export type StartSensorTestMutationHookResult = ReturnType<typeof useStartSensorTestMutation>;
export type StartSensorTestMutationResult = Apollo.MutationResult<StartSensorTestMutation>;
export type StartSensorTestMutationOptions = Apollo.BaseMutationOptions<StartSensorTestMutation, StartSensorTestMutationVariables>;
export const GetDeviceInfoDocument = gql`
    mutation GetDeviceInfo($deviceId: String!) {
  getDeviceInfo(deviceId: $deviceId) {
    ...SmartKnobResponseFragment
  }
}
    ${SmartKnobResponseFragmentFragmentDoc}`;
export type GetDeviceInfoMutationFn = Apollo.MutationFunction<GetDeviceInfoMutation, GetDeviceInfoMutationVariables>;

/**
 * __useGetDeviceInfoMutation__
 *
 * To run a mutation, you first call `useGetDeviceInfoMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useGetDeviceInfoMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [getDeviceInfoMutation, { data, loading, error }] = useGetDeviceInfoMutation({
 *   variables: {
 *      deviceId: // value for 'deviceId'
 *   },
 * });
 */
export function useGetDeviceInfoMutation(baseOptions?: ApolloReactHooks.MutationHookOptions<GetDeviceInfoMutation, GetDeviceInfoMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return ApolloReactHooks.useMutation<GetDeviceInfoMutation, GetDeviceInfoMutationVariables>(GetDeviceInfoDocument, options);
      }
export type GetDeviceInfoMutationHookResult = ReturnType<typeof useGetDeviceInfoMutation>;
export type GetDeviceInfoMutationResult = Apollo.MutationResult<GetDeviceInfoMutation>;
export type GetDeviceInfoMutationOptions = Apollo.BaseMutationOptions<GetDeviceInfoMutation, GetDeviceInfoMutationVariables>;
export const GetLightingConfigDocument = gql`
    query GetLightingConfig($deviceId: String!) {
  currentLightingConfig(deviceId: $deviceId) {
    ...LightingConfigFragment
  }
}
    ${LightingConfigFragmentFragmentDoc}`;

/**
 * __useGetLightingConfigQuery__
 *
 * To run a query within a React component, call `useGetLightingConfigQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetLightingConfigQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetLightingConfigQuery({
 *   variables: {
 *      deviceId: // value for 'deviceId'
 *   },
 * });
 */
export function useGetLightingConfigQuery(baseOptions: ApolloReactHooks.QueryHookOptions<GetLightingConfigQuery, GetLightingConfigQueryVariables> & ({ variables: GetLightingConfigQueryVariables; skip?: boolean; } | { skip: boolean; }) ) {
        const options = {...defaultOptions, ...baseOptions}
        return ApolloReactHooks.useQuery<GetLightingConfigQuery, GetLightingConfigQueryVariables>(GetLightingConfigDocument, options);
      }
export function useGetLightingConfigLazyQuery(baseOptions?: ApolloReactHooks.LazyQueryHookOptions<GetLightingConfigQuery, GetLightingConfigQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return ApolloReactHooks.useLazyQuery<GetLightingConfigQuery, GetLightingConfigQueryVariables>(GetLightingConfigDocument, options);
        }
export function useGetLightingConfigSuspenseQuery(baseOptions?: ApolloReactHooks.SkipToken | ApolloReactHooks.SuspenseQueryHookOptions<GetLightingConfigQuery, GetLightingConfigQueryVariables>) {
          const options = baseOptions === ApolloReactHooks.skipToken ? baseOptions : {...defaultOptions, ...baseOptions}
          return ApolloReactHooks.useSuspenseQuery<GetLightingConfigQuery, GetLightingConfigQueryVariables>(GetLightingConfigDocument, options);
        }
export type GetLightingConfigQueryHookResult = ReturnType<typeof useGetLightingConfigQuery>;
export type GetLightingConfigLazyQueryHookResult = ReturnType<typeof useGetLightingConfigLazyQuery>;
export type GetLightingConfigSuspenseQueryHookResult = ReturnType<typeof useGetLightingConfigSuspenseQuery>;
export type GetLightingConfigQueryResult = Apollo.QueryResult<GetLightingConfigQuery, GetLightingConfigQueryVariables>;
export const SetLightingConfigDocument = gql`
    mutation SetLightingConfig($config: LightingConfigInput!) {
  sendLightingConfig(config: $config)
}
    `;
export type SetLightingConfigMutationFn = Apollo.MutationFunction<SetLightingConfigMutation, SetLightingConfigMutationVariables>;

/**
 * __useSetLightingConfigMutation__
 *
 * To run a mutation, you first call `useSetLightingConfigMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useSetLightingConfigMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [setLightingConfigMutation, { data, loading, error }] = useSetLightingConfigMutation({
 *   variables: {
 *      config: // value for 'config'
 *   },
 * });
 */
export function useSetLightingConfigMutation(baseOptions?: ApolloReactHooks.MutationHookOptions<SetLightingConfigMutation, SetLightingConfigMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return ApolloReactHooks.useMutation<SetLightingConfigMutation, SetLightingConfigMutationVariables>(SetLightingConfigDocument, options);
      }
export type SetLightingConfigMutationHookResult = ReturnType<typeof useSetLightingConfigMutation>;
export type SetLightingConfigMutationResult = Apollo.MutationResult<SetLightingConfigMutation>;
export type SetLightingConfigMutationOptions = Apollo.BaseMutationOptions<SetLightingConfigMutation, SetLightingConfigMutationVariables>;
export const SendLightEventDocument = gql`
    mutation SendLightEvent($deviceId: String!, $event: LightEventInput!) {
  sendLightEvent(deviceId: $deviceId, event: $event) {
    ...SmartKnobResponseFragment
  }
}
    ${SmartKnobResponseFragmentFragmentDoc}`;
export type SendLightEventMutationFn = Apollo.MutationFunction<SendLightEventMutation, SendLightEventMutationVariables>;

/**
 * __useSendLightEventMutation__
 *
 * To run a mutation, you first call `useSendLightEventMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useSendLightEventMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [sendLightEventMutation, { data, loading, error }] = useSendLightEventMutation({
 *   variables: {
 *      deviceId: // value for 'deviceId'
 *      event: // value for 'event'
 *   },
 * });
 */
export function useSendLightEventMutation(baseOptions?: ApolloReactHooks.MutationHookOptions<SendLightEventMutation, SendLightEventMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return ApolloReactHooks.useMutation<SendLightEventMutation, SendLightEventMutationVariables>(SendLightEventDocument, options);
      }
export type SendLightEventMutationHookResult = ReturnType<typeof useSendLightEventMutation>;
export type SendLightEventMutationResult = Apollo.MutationResult<SendLightEventMutation>;
export type SendLightEventMutationOptions = Apollo.BaseMutationOptions<SendLightEventMutation, SendLightEventMutationVariables>;
export const GetMotorConfigDocument = gql`
    query GetMotorConfig($deviceId: String!) {
  currentMotorConfig(deviceId: $deviceId) {
    ...MotorConfigFragment
  }
}
    ${MotorConfigFragmentFragmentDoc}`;

/**
 * __useGetMotorConfigQuery__
 *
 * To run a query within a React component, call `useGetMotorConfigQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetMotorConfigQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetMotorConfigQuery({
 *   variables: {
 *      deviceId: // value for 'deviceId'
 *   },
 * });
 */
export function useGetMotorConfigQuery(baseOptions: ApolloReactHooks.QueryHookOptions<GetMotorConfigQuery, GetMotorConfigQueryVariables> & ({ variables: GetMotorConfigQueryVariables; skip?: boolean; } | { skip: boolean; }) ) {
        const options = {...defaultOptions, ...baseOptions}
        return ApolloReactHooks.useQuery<GetMotorConfigQuery, GetMotorConfigQueryVariables>(GetMotorConfigDocument, options);
      }
export function useGetMotorConfigLazyQuery(baseOptions?: ApolloReactHooks.LazyQueryHookOptions<GetMotorConfigQuery, GetMotorConfigQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return ApolloReactHooks.useLazyQuery<GetMotorConfigQuery, GetMotorConfigQueryVariables>(GetMotorConfigDocument, options);
        }
export function useGetMotorConfigSuspenseQuery(baseOptions?: ApolloReactHooks.SkipToken | ApolloReactHooks.SuspenseQueryHookOptions<GetMotorConfigQuery, GetMotorConfigQueryVariables>) {
          const options = baseOptions === ApolloReactHooks.skipToken ? baseOptions : {...defaultOptions, ...baseOptions}
          return ApolloReactHooks.useSuspenseQuery<GetMotorConfigQuery, GetMotorConfigQueryVariables>(GetMotorConfigDocument, options);
        }
export type GetMotorConfigQueryHookResult = ReturnType<typeof useGetMotorConfigQuery>;
export type GetMotorConfigLazyQueryHookResult = ReturnType<typeof useGetMotorConfigLazyQuery>;
export type GetMotorConfigSuspenseQueryHookResult = ReturnType<typeof useGetMotorConfigSuspenseQuery>;
export type GetMotorConfigQueryResult = Apollo.QueryResult<GetMotorConfigQuery, GetMotorConfigQueryVariables>;
export const SetMotorConfigDocument = gql`
    mutation SetMotorConfig($config: MotorConfigInput!) {
  sendMotorConfig(config: $config)
}
    `;
export type SetMotorConfigMutationFn = Apollo.MutationFunction<SetMotorConfigMutation, SetMotorConfigMutationVariables>;

/**
 * __useSetMotorConfigMutation__
 *
 * To run a mutation, you first call `useSetMotorConfigMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useSetMotorConfigMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [setMotorConfigMutation, { data, loading, error }] = useSetMotorConfigMutation({
 *   variables: {
 *      config: // value for 'config'
 *   },
 * });
 */
export function useSetMotorConfigMutation(baseOptions?: ApolloReactHooks.MutationHookOptions<SetMotorConfigMutation, SetMotorConfigMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return ApolloReactHooks.useMutation<SetMotorConfigMutation, SetMotorConfigMutationVariables>(SetMotorConfigDocument, options);
      }
export type SetMotorConfigMutationHookResult = ReturnType<typeof useSetMotorConfigMutation>;
export type SetMotorConfigMutationResult = Apollo.MutationResult<SetMotorConfigMutation>;
export type SetMotorConfigMutationOptions = Apollo.BaseMutationOptions<SetMotorConfigMutation, SetMotorConfigMutationVariables>;
export const GetTemperatureConfigDocument = gql`
    query GetTemperatureConfig($deviceId: String!) {
  currentTemperatureConfig(deviceId: $deviceId) {
    ...TemperatureConfigFragment
  }
}
    ${TemperatureConfigFragmentFragmentDoc}`;

/**
 * __useGetTemperatureConfigQuery__
 *
 * To run a query within a React component, call `useGetTemperatureConfigQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetTemperatureConfigQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetTemperatureConfigQuery({
 *   variables: {
 *      deviceId: // value for 'deviceId'
 *   },
 * });
 */
export function useGetTemperatureConfigQuery(baseOptions: ApolloReactHooks.QueryHookOptions<GetTemperatureConfigQuery, GetTemperatureConfigQueryVariables> & ({ variables: GetTemperatureConfigQueryVariables; skip?: boolean; } | { skip: boolean; }) ) {
        const options = {...defaultOptions, ...baseOptions}
        return ApolloReactHooks.useQuery<GetTemperatureConfigQuery, GetTemperatureConfigQueryVariables>(GetTemperatureConfigDocument, options);
      }
export function useGetTemperatureConfigLazyQuery(baseOptions?: ApolloReactHooks.LazyQueryHookOptions<GetTemperatureConfigQuery, GetTemperatureConfigQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return ApolloReactHooks.useLazyQuery<GetTemperatureConfigQuery, GetTemperatureConfigQueryVariables>(GetTemperatureConfigDocument, options);
        }
export function useGetTemperatureConfigSuspenseQuery(baseOptions?: ApolloReactHooks.SkipToken | ApolloReactHooks.SuspenseQueryHookOptions<GetTemperatureConfigQuery, GetTemperatureConfigQueryVariables>) {
          const options = baseOptions === ApolloReactHooks.skipToken ? baseOptions : {...defaultOptions, ...baseOptions}
          return ApolloReactHooks.useSuspenseQuery<GetTemperatureConfigQuery, GetTemperatureConfigQueryVariables>(GetTemperatureConfigDocument, options);
        }
export type GetTemperatureConfigQueryHookResult = ReturnType<typeof useGetTemperatureConfigQuery>;
export type GetTemperatureConfigLazyQueryHookResult = ReturnType<typeof useGetTemperatureConfigLazyQuery>;
export type GetTemperatureConfigSuspenseQueryHookResult = ReturnType<typeof useGetTemperatureConfigSuspenseQuery>;
export type GetTemperatureConfigQueryResult = Apollo.QueryResult<GetTemperatureConfigQuery, GetTemperatureConfigQueryVariables>;
export const SetTemperatureConfigDocument = gql`
    mutation SetTemperatureConfig($config: TemperatureConfigInput!) {
  sendTemperatureConfig(config: $config)
}
    `;
export type SetTemperatureConfigMutationFn = Apollo.MutationFunction<SetTemperatureConfigMutation, SetTemperatureConfigMutationVariables>;

/**
 * __useSetTemperatureConfigMutation__
 *
 * To run a mutation, you first call `useSetTemperatureConfigMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useSetTemperatureConfigMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [setTemperatureConfigMutation, { data, loading, error }] = useSetTemperatureConfigMutation({
 *   variables: {
 *      config: // value for 'config'
 *   },
 * });
 */
export function useSetTemperatureConfigMutation(baseOptions?: ApolloReactHooks.MutationHookOptions<SetTemperatureConfigMutation, SetTemperatureConfigMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return ApolloReactHooks.useMutation<SetTemperatureConfigMutation, SetTemperatureConfigMutationVariables>(SetTemperatureConfigDocument, options);
      }
export type SetTemperatureConfigMutationHookResult = ReturnType<typeof useSetTemperatureConfigMutation>;
export type SetTemperatureConfigMutationResult = Apollo.MutationResult<SetTemperatureConfigMutation>;
export type SetTemperatureConfigMutationOptions = Apollo.BaseMutationOptions<SetTemperatureConfigMutation, SetTemperatureConfigMutationVariables>;
export const EventsDocument = gql`
    subscription Events {
  event {
    ...EventFragment
  }
}
    ${EventFragmentFragmentDoc}
${DetentReachedEventFragmentFragmentDoc}
${AngleChangeEventFragmentFragmentDoc}
${TemperatureChangeEventFragmentFragmentDoc}
${EndStopReachedEventFragmentFragmentDoc}
${MotorCalibrationEventFragmentFragmentDoc}
${SensorTestEventFragmentFragmentDoc}
${SnapPointReachedEventFragmentFragmentDoc}
${SystemStartupEventFragmentFragmentDoc}
${TmcStatusEventFragmentFragmentDoc}
${HapticsConfiguredEventFragmentFragmentDoc}`;

/**
 * __useEventsSubscription__
 *
 * To run a query within a React component, call `useEventsSubscription` and pass it any options that fit your needs.
 * When your component renders, `useEventsSubscription` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the subscription, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useEventsSubscription({
 *   variables: {
 *   },
 * });
 */
export function useEventsSubscription(baseOptions?: ApolloReactHooks.SubscriptionHookOptions<EventsSubscription, EventsSubscriptionVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return ApolloReactHooks.useSubscription<EventsSubscription, EventsSubscriptionVariables>(EventsDocument, options);
      }
export type EventsSubscriptionHookResult = ReturnType<typeof useEventsSubscription>;
export type EventsSubscriptionResult = Apollo.SubscriptionResult<EventsSubscription>;
export const SendHapticEventDocument = gql`
    mutation SendHapticEvent($deviceId: String!, $event: HapticEventInput!) {
  sendHapticEvent(deviceId: $deviceId, event: $event) {
    ...SmartKnobResponseFragment
  }
}
    ${SmartKnobResponseFragmentFragmentDoc}`;
export type SendHapticEventMutationFn = Apollo.MutationFunction<SendHapticEventMutation, SendHapticEventMutationVariables>;

/**
 * __useSendHapticEventMutation__
 *
 * To run a mutation, you first call `useSendHapticEventMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useSendHapticEventMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [sendHapticEventMutation, { data, loading, error }] = useSendHapticEventMutation({
 *   variables: {
 *      deviceId: // value for 'deviceId'
 *      event: // value for 'event'
 *   },
 * });
 */
export function useSendHapticEventMutation(baseOptions?: ApolloReactHooks.MutationHookOptions<SendHapticEventMutation, SendHapticEventMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return ApolloReactHooks.useMutation<SendHapticEventMutation, SendHapticEventMutationVariables>(SendHapticEventDocument, options);
      }
export type SendHapticEventMutationHookResult = ReturnType<typeof useSendHapticEventMutation>;
export type SendHapticEventMutationResult = Apollo.MutationResult<SendHapticEventMutation>;
export type SendHapticEventMutationOptions = Apollo.BaseMutationOptions<SendHapticEventMutation, SendHapticEventMutationVariables>;
export const GetHapticsConfigDocument = gql`
    query GetHapticsConfig($deviceId: String!) {
  currentHapticsConfig(deviceId: $deviceId) {
    ...HapticsConfigFragment
  }
}
    ${HapticsConfigFragmentFragmentDoc}`;

/**
 * __useGetHapticsConfigQuery__
 *
 * To run a query within a React component, call `useGetHapticsConfigQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetHapticsConfigQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetHapticsConfigQuery({
 *   variables: {
 *      deviceId: // value for 'deviceId'
 *   },
 * });
 */
export function useGetHapticsConfigQuery(baseOptions: ApolloReactHooks.QueryHookOptions<GetHapticsConfigQuery, GetHapticsConfigQueryVariables> & ({ variables: GetHapticsConfigQueryVariables; skip?: boolean; } | { skip: boolean; }) ) {
        const options = {...defaultOptions, ...baseOptions}
        return ApolloReactHooks.useQuery<GetHapticsConfigQuery, GetHapticsConfigQueryVariables>(GetHapticsConfigDocument, options);
      }
export function useGetHapticsConfigLazyQuery(baseOptions?: ApolloReactHooks.LazyQueryHookOptions<GetHapticsConfigQuery, GetHapticsConfigQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return ApolloReactHooks.useLazyQuery<GetHapticsConfigQuery, GetHapticsConfigQueryVariables>(GetHapticsConfigDocument, options);
        }
export function useGetHapticsConfigSuspenseQuery(baseOptions?: ApolloReactHooks.SkipToken | ApolloReactHooks.SuspenseQueryHookOptions<GetHapticsConfigQuery, GetHapticsConfigQueryVariables>) {
          const options = baseOptions === ApolloReactHooks.skipToken ? baseOptions : {...defaultOptions, ...baseOptions}
          return ApolloReactHooks.useSuspenseQuery<GetHapticsConfigQuery, GetHapticsConfigQueryVariables>(GetHapticsConfigDocument, options);
        }
export type GetHapticsConfigQueryHookResult = ReturnType<typeof useGetHapticsConfigQuery>;
export type GetHapticsConfigLazyQueryHookResult = ReturnType<typeof useGetHapticsConfigLazyQuery>;
export type GetHapticsConfigSuspenseQueryHookResult = ReturnType<typeof useGetHapticsConfigSuspenseQuery>;
export type GetHapticsConfigQueryResult = Apollo.QueryResult<GetHapticsConfigQuery, GetHapticsConfigQueryVariables>;
export const SetHapticsConfigDocument = gql`
    mutation SetHapticsConfig($config: HapticsConfigInput!) {
  sendHapticsConfig(config: $config) {
    success
    configId
    message
    config {
      ...HapticsConfigFragment
    }
  }
}
    ${HapticsConfigFragmentFragmentDoc}`;
export type SetHapticsConfigMutationFn = Apollo.MutationFunction<SetHapticsConfigMutation, SetHapticsConfigMutationVariables>;

/**
 * __useSetHapticsConfigMutation__
 *
 * To run a mutation, you first call `useSetHapticsConfigMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useSetHapticsConfigMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [setHapticsConfigMutation, { data, loading, error }] = useSetHapticsConfigMutation({
 *   variables: {
 *      config: // value for 'config'
 *   },
 * });
 */
export function useSetHapticsConfigMutation(baseOptions?: ApolloReactHooks.MutationHookOptions<SetHapticsConfigMutation, SetHapticsConfigMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return ApolloReactHooks.useMutation<SetHapticsConfigMutation, SetHapticsConfigMutationVariables>(SetHapticsConfigDocument, options);
      }
export type SetHapticsConfigMutationHookResult = ReturnType<typeof useSetHapticsConfigMutation>;
export type SetHapticsConfigMutationResult = Apollo.MutationResult<SetHapticsConfigMutation>;
export type SetHapticsConfigMutationOptions = Apollo.BaseMutationOptions<SetHapticsConfigMutation, SetHapticsConfigMutationVariables>;