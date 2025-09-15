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
  __typename: 'AngleChangeEvent';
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
  /** Whether the knob is currently out of bounds (past end stops) */
  isOutOfBounds: Scalars['Boolean']['output'];
  /** Whether snap detents are enabled */
  snapDetents: Scalars['Boolean']['output'];
};

export enum ApiScalarDataTypeEnum {
  /** Boolean */
  BOOLEAN = 'BOOLEAN',
  /** Color */
  COLOR = 'COLOR',
  /** Date */
  DATE = 'DATE',
  /** Date Time */
  DATE_TIME = 'DATE_TIME',
  /** Double */
  DOUBLE = 'DOUBLE',
  /** Email */
  EMAIL = 'EMAIL',
  /** Float */
  FLOAT = 'FLOAT',
  /** Hyper Text */
  HYPERTEXT = 'HYPERTEXT',
  /** Integer */
  INT = 'INT',
  /** Month */
  MONTH = 'MONTH',
  /** Phone */
  PHONE = 'PHONE',
  /** String */
  STRING = 'STRING',
  /** Text */
  TEXT = 'TEXT',
  /** Time */
  TIME = 'TIME',
  /** Link */
  URI = 'URI',
  /** Week */
  WEEK = 'WEEK',
  /** Year */
  YEAR = 'YEAR'
}

export enum CalibrationStatus {
  /** Calibration completed successfully */
  CALIBRATED = 'CALIBRATED',
  /** Calibration in progress */
  CALIBRATING = 'CALIBRATING',
  /** Calibration failed */
  FAILED = 'FAILED',
  /** Not calibrated */
  NOT_CALIBRATED = 'NOT_CALIBRATED'
}

/** Chronological Period Type */
export enum ChronologicalPeriodTypeEnum {
  /** Daily */
  DAILY = 'DAILY',
  /** Monthly */
  MONTHLY = 'MONTHLY',
  /** Weekly */
  WEEKLY = 'WEEKLY',
  /** Yearly */
  YEARLY = 'YEARLY'
}

/** Chronological Unit Type */
export enum ChronologicalUnitTypeEnum {
  /** Day(s) */
  DAY = 'DAY',
  /** Hour(s) */
  HOUR = 'HOUR',
  /** Minute(s) */
  MINUTE = 'MINUTE',
  /** Month(s) */
  MONTH = 'MONTH',
  /** Week(s) */
  WEEK = 'WEEK',
  /** Year(s) */
  YEAR = 'YEAR'
}

export type ClientInterface = {
  __typename: 'ClientInterface';
  kind: Scalars['String']['output'];
  name: Scalars['String']['output'];
  possibleTypes: Maybe<Array<Maybe<ClientInterfaceType>>>;
};

export type ClientInterfaceType = {
  __typename: 'ClientInterfaceType';
  name: Scalars['String']['output'];
};

/** Represents a Config in the system */
export type Config = {
  /** Configuration description */
  description: Maybe<Scalars['String']['output']>;
  /** Whether this config is currently active */
  isActive: Scalars['Boolean']['output'];
  /** Configuration name */
  name: Scalars['String']['output'];
};

/** Detent reached event from SmartKnob */
export type DetentReachedEvent = Event & {
  __typename: 'DetentReachedEvent';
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
  __typename: 'EndStopReachedEvent';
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
  __typename: 'EnumDescription';
  description: Scalars['String']['output'];
  name: Scalars['String']['output'];
  values: Maybe<Array<Maybe<EnumValue>>>;
};

export type EnumValue = {
  __typename: 'EnumValue';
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
  ANGLE_CHANGE = 'ANGLE_CHANGE',
  /** Detent reached events */
  DETENT_REACHED = 'DETENT_REACHED',
  /** End stop reached events */
  END_STOP_REACHED = 'END_STOP_REACHED',
  /** Haptic events (tick, double tick, etc.) */
  HAPTIC = 'HAPTIC',
  /** Light events (flash, color change, etc.) */
  LIGHT = 'LIGHT',
  /** Motor calibration events */
  MOTOR_CALIBRATION = 'MOTOR_CALIBRATION',
  /** Sensor test events */
  SENSOR_TEST = 'SENSOR_TEST',
  /** Snap point reached events */
  SNAP_POINT_REACHED = 'SNAP_POINT_REACHED',
  /** System startup events */
  SYSTEM_STARTUP = 'SYSTEM_STARTUP',
  /** Temperature change events */
  TEMPERATURE = 'TEMPERATURE',
  /** TMC status events */
  TMC_STATUS = 'TMC_STATUS'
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
  __typename: 'HapticsConfig';
  /** Starting angle in degrees */
  angle: Scalars['Float']['output'];
  /** Configuration description */
  description: Maybe<Scalars['String']['output']>;
  /** Number of detents */
  detentCount: Maybe<Scalars['Int']['output']>;
  /** First end stop angle in degrees */
  firstEndStop: Maybe<Scalars['Float']['output']>;
  /** Additional revolutions for global angle tracking */
  globalAngleRevolutionsOffset: Maybe<Scalars['Int']['output']>;
  /** Whether this config is currently active */
  isActive: Scalars['Boolean']['output'];
  /** Configuration name */
  name: Scalars['String']['output'];
  /** Second end stop angle in degrees */
  secondEndStop: Maybe<Scalars['Float']['output']>;
  /** Enable snap-to-detent behavior */
  snapDetents: Maybe<Scalars['Boolean']['output']>;
  /** Haptic strength multiplier */
  strength: Maybe<Scalars['Float']['output']>;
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
  __typename: 'HapticsConfiguredEvent';
  /** Starting angle */
  angle: Scalars['Float']['output'];
  /** Configuration identifier */
  configId: Scalars['String']['output'];
  /** Number of detents */
  detentCount: Scalars['Int']['output'];
  /** Device ID that generated the event */
  deviceId: Scalars['String']['output'];
  /** First end stop angle (if set) */
  firstEndStop: Maybe<Scalars['Float']['output']>;
  /** The Event's ID */
  id: Scalars['ID']['output'];
  /** Second end stop angle (if set) */
  secondEndStop: Maybe<Scalars['Float']['output']>;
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
  __typename: 'LightingConfig';
  /** Animation speed (0-100) */
  animationSpeed: Scalars['Int']['output'];
  /** Blue component (0-255) */
  blue: Scalars['Int']['output'];
  /** Brightness level (0-255) */
  brightness: Scalars['Int']['output'];
  /** Configuration description */
  description: Maybe<Scalars['String']['output']>;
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
  FIRST = 'FIRST',
  /** 4th */
  FOURTH = 'FOURTH',
  /** 2nd */
  SECOND = 'SECOND',
  /** 3rd */
  THIRD = 'THIRD'
}

/** Motor calibration completed event from SmartKnob */
export type MotorCalibrationCompletedEvent = Event & {
  __typename: 'MotorCalibrationCompletedEvent';
  /** Current haptics config ID */
  configId: Scalars['String']['output'];
  /** Device ID that generated the event */
  deviceId: Scalars['String']['output'];
  /** Motor direction */
  directionCw: Scalars['Boolean']['output'];
  /** Error message if failed */
  errorMessage: Maybe<Scalars['String']['output']>;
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
  __typename: 'MotorCalibrationEvent';
  /** Device ID that generated the event */
  deviceId: Scalars['String']['output'];
  /** Error message if calibration failed */
  errorMessage: Maybe<Scalars['String']['output']>;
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
  __typename: 'MotorCalibrationStartedEvent';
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
  __typename: 'MotorConfig';
  /** Motor calibration status */
  calibrationStatus: CalibrationStatus;
  /** Configuration description */
  description: Maybe<Scalars['String']['output']>;
  /** Motor enable/disable state */
  enabled: Scalars['Boolean']['output'];
  /** Whether this config is currently active */
  isActive: Scalars['Boolean']['output'];
  /** Maximum torque limit */
  maxTorque: Scalars['Float']['output'];
  /** Configuration name */
  name: Scalars['String']['output'];
  /** PID controller gains */
  pidGains: Maybe<PIDGains>;
  /** Velocity limit for motion control */
  velocityLimit: Scalars['Float']['output'];
};

export type MotorConfigInput = {
  /** Motor enable/disable state */
  enabled: Scalars['Boolean']['input'];
  /** Maximum torque limit */
  maxTorque: Scalars['Float']['input'];
  /** PID controller gains */
  pidGains?: InputMaybe<PIDGainsInput>;
  /** Velocity limit for motion control */
  velocityLimit: Scalars['Float']['input'];
};

export type Mutation = {
  __typename: 'Mutation';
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


export type MutationconnectSmartKnobArgs = {
  baudRate?: InputMaybe<Scalars['Int']['input']>;
  deviceId: Scalars['String']['input'];
  port: Scalars['String']['input'];
};


export type MutationdisconnectSmartKnobArgs = {
  deviceId: Scalars['String']['input'];
};


export type MutationgetDeviceInfoArgs = {
  deviceId: Scalars['String']['input'];
};


export type MutationresetSmartKnobArgs = {
  deviceId: Scalars['String']['input'];
};


export type MutationsendHapticEventArgs = {
  deviceId: Scalars['String']['input'];
  event: HapticEventInput;
};


export type MutationsendHapticsConfigArgs = {
  config: HapticsConfigInput;
};


export type MutationsendLightEventArgs = {
  deviceId: Scalars['String']['input'];
  event: LightEventInput;
};


export type MutationsendLightingConfigArgs = {
  config: LightingConfigInput;
};


export type MutationsendMotorConfigArgs = {
  config: MotorConfigInput;
};


export type MutationsendTemperatureConfigArgs = {
  config: TemperatureConfigInput;
};


export type MutationsetMotorEnabledArgs = {
  deviceId: Scalars['String']['input'];
  enabled: Scalars['Boolean']['input'];
};


export type MutationsetMotorTorqueLimitArgs = {
  deviceId: Scalars['String']['input'];
  maxTorque: Scalars['Float']['input'];
};


export type MutationstartSensorTestArgs = {
  deviceId: Scalars['String']['input'];
};

export enum OrderDirectionEnum {
  /** Order Ascending */
  ASC = 'ASC',
  /** Order Descending */
  DESC = 'DESC'
}

export type PIDGains = {
  __typename: 'PIDGains';
  /** Derivative gain */
  kd: Scalars['Float']['output'];
  /** Integral gain */
  ki: Scalars['Float']['output'];
  /** Proportional gain */
  kp: Scalars['Float']['output'];
};

export type PIDGainsInput = {
  /** Derivative gain */
  kd: Scalars['Float']['input'];
  /** Integral gain */
  ki: Scalars['Float']['input'];
  /** Proportional gain */
  kp: Scalars['Float']['input'];
};

export type Query = {
  __typename: 'Query';
  /** Get current haptics configuration */
  currentHapticsConfig: Maybe<HapticsConfig>;
  /** Get current lighting configuration */
  currentLightingConfig: Maybe<LightingConfig>;
  /** Get current motor configuration */
  currentMotorConfig: Maybe<MotorConfig>;
  /** Get current temperature configuration */
  currentTemperatureConfig: Maybe<TemperatureConfig>;
  getDetailedInputObjectConfig: Maybe<Scalars['JSON']['output']>;
  getEnum: Maybe<EnumDescription>;
  getEnums: Maybe<Array<Maybe<EnumDescription>>>;
  getInputObjectConfig: Maybe<Scalars['JSON']['output']>;
  getInterfaceTypes: Maybe<Array<Maybe<ClientInterface>>>;
  /** Get current SmartKnob device status */
  smartKnobStatus: SmartKnobStatus;
};


export type QuerycurrentHapticsConfigArgs = {
  deviceId?: InputMaybe<Scalars['String']['input']>;
};


export type QuerycurrentLightingConfigArgs = {
  deviceId?: InputMaybe<Scalars['String']['input']>;
};


export type QuerycurrentMotorConfigArgs = {
  deviceId?: InputMaybe<Scalars['String']['input']>;
};


export type QuerycurrentTemperatureConfigArgs = {
  deviceId?: InputMaybe<Scalars['String']['input']>;
};


export type QuerygetDetailedInputObjectConfigArgs = {
  name: Scalars['String']['input'];
};


export type QuerygetEnumArgs = {
  enum: Scalars['String']['input'];
};


export type QuerygetEnumsArgs = {
  enums: Array<InputMaybe<Scalars['String']['input']>>;
};


export type QuerygetInputObjectConfigArgs = {
  name: Scalars['String']['input'];
};


export type QuerysmartKnobStatusArgs = {
  deviceId?: InputMaybe<Scalars['String']['input']>;
};

/** Sensor test completed event from SmartKnob */
export type SensorTestCompletedEvent = Event & {
  __typename: 'SensorTestCompletedEvent';
  /** Current haptics config ID */
  configId: Scalars['String']['output'];
  /** Device ID that generated the event */
  deviceId: Scalars['String']['output'];
  /** Error message if failed */
  errorMessage: Maybe<Scalars['String']['output']>;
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
  __typename: 'SensorTestEvent';
  /** Device ID that generated the event */
  deviceId: Scalars['String']['output'];
  /** Error message if test failed */
  errorMessage: Maybe<Scalars['String']['output']>;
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
  __typename: 'SensorTestStartedEvent';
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
  __typename: 'SmartKnobResponse';
  /** Error details if operation failed */
  error: Maybe<Scalars['String']['output']>;
  /** Response message */
  message: Maybe<Scalars['String']['output']>;
  /** Operation success status */
  success: Scalars['Boolean']['output'];
};

export type SmartKnobStatus = {
  __typename: 'SmartKnobStatus';
  /** Device connection status */
  connected: Scalars['Boolean']['output'];
  /** Current angle in degrees */
  currentAngle: Scalars['Float']['output'];
  /** Global angle in degrees */
  globalAngle: Scalars['Float']['output'];
  /** Last event timestamp */
  lastEventTime: Maybe<Scalars['DateTime']['output']>;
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
  __typename: 'SnapPointReachedEvent';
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
  __typename: 'Subscription';
  /** Subscribe to events with optional filtering */
  event: Event;
};


export type SubscriptioneventArgs = {
  deviceId?: InputMaybe<Scalars['String']['input']>;
  types?: InputMaybe<Array<InputMaybe<EventType>>>;
};

/** System startup event from SmartKnob */
export type SystemStartupEvent = Event & {
  __typename: 'SystemStartupEvent';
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
export type TMCStatusEvent = Event & {
  __typename: 'TMCStatusEvent';
  /** Device ID that generated the event */
  deviceId: Scalars['String']['output'];
  /** Fault code if status indicates fault */
  faultCode: Maybe<Scalars['Int']['output']>;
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
  __typename: 'TemperatureChangeEvent';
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
  __typename: 'TemperatureConfig';
  /** Enable automatic shutdown on critical temperature */
  autoShutdown: Scalars['Boolean']['output'];
  /** Critical temperature threshold in Celsius */
  criticalTemp: Scalars['Float']['output'];
  /** Configuration description */
  description: Maybe<Scalars['String']['output']>;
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
  DG = 'DG',
  /** Gram */
  G = 'G',
  /** Kilogram */
  KG = 'KG',
  /** Litre */
  L = 'L',
  /** Milligram */
  MG = 'MG',
  /** Milliliter */
  ML = 'ML',
  /** Piece */
  PIECE = 'PIECE',
  /** Pinch */
  PINCH = 'PINCH',
  /** Portion */
  PORTION = 'PORTION',
  /** Table Spoon */
  TBSP = 'TBSP',
  /** Tea Spoon */
  TSP = 'TSP',
  /** Unit */
  UNIT = 'UNIT'
}

/** Week Days */
export enum WeekDayEnum {
  /** Friday */
  FRIDAY = 'FRIDAY',
  /** Monday */
  MONDAY = 'MONDAY',
  /** Saturday */
  SATURDAY = 'SATURDAY',
  /** Sunday */
  SUNDAY = 'SUNDAY',
  /** Thursday */
  THURSDAY = 'THURSDAY',
  /** Tuesday */
  TUESDAY = 'TUESDAY',
  /** Wednesday */
  WEDNESDAY = 'WEDNESDAY'
}

/** YearMonths */
export enum YearMonthsEnum {
  /** April */
  APRIL = 'APRIL',
  /** August */
  AUGUST = 'AUGUST',
  /** December */
  DECEMBER = 'DECEMBER',
  /** February */
  FEBRUARY = 'FEBRUARY',
  /** January */
  JANUARY = 'JANUARY',
  /** July */
  JULY = 'JULY',
  /** June */
  JUNE = 'JUNE',
  /** March */
  MARCH = 'MARCH',
  /** May */
  MAY = 'MAY',
  /** November */
  NOVEMBER = 'NOVEMBER',
  /** October */
  OCTOBER = 'OCTOBER',
  /** September */
  SEPTEMBER = 'SEPTEMBER'
}
