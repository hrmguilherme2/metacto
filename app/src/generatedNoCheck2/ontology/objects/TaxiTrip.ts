import type { PropertyDef as $PropertyDef } from '@gsoftware/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import type {
  PropertyKeys as $PropertyKeys,
  ObjectTypeDefinition as $ObjectTypeDefinition,
  ObjectMetadata as $ObjectMetadata,
} from '@gsoftware/client';
import type {
  ObjectSet as $ObjectSet,
  Osdk as $Osdk,
  OsdkObject as $OsdkObject,
  PropertyValueWireToClient as $PropType,
  SingleLinkAccessor as $SingleLinkAccessor,
} from '@gsoftware/client';

export namespace TaxiTrip {
  export type PropertyKeys =
    | 'dropoffAt'
    | 'dropoffLocationId'
    | 'eventTime'
    | 'fareAmount'
    | 'paymentType'
    | 'paymentTypeLabel'
    | 'pickupAt'
    | 'pickupLocationId'
    | 'serviceType'
    | 'serviceTypeLabel'
    | 'sourceMonth'
    | 'tipAmount'
    | 'totalAmount'
    | 'tripDistanceMiles'
    | 'tripDurationSeconds'
    | 'tripId';

  export type Links = {};

  export interface Props {
    /**
     *   display name: 'Dropoff At'
     */
    readonly dropoffAt: $PropType['timestamp'] | undefined;
    /**
     *   display name: 'Dropoff Location ID'
     */
    readonly dropoffLocationId: $PropType['integer'] | undefined;
    /**
     *   display name: 'Event Time'
     */
    readonly eventTime: $PropType['timestamp'] | undefined;
    /**
     *   display name: 'Fare Amount'
     */
    readonly fareAmount: $PropType['double'] | undefined;
    /**
     *   display name: 'Payment Type'
     */
    readonly paymentType: $PropType['string'] | undefined;
    /**
     *   display name: 'Payment Type Label'
     */
    readonly paymentTypeLabel: $PropType['string'] | undefined;
    /**
     *   display name: 'Pickup At'
     */
    readonly pickupAt: $PropType['timestamp'] | undefined;
    /**
     *   display name: 'Pickup Location ID'
     */
    readonly pickupLocationId: $PropType['integer'] | undefined;
    /**
     *   display name: 'Service Type'
     */
    readonly serviceType: $PropType['string'] | undefined;
    /**
     *   display name: 'Service Type Label'
     */
    readonly serviceTypeLabel: $PropType['string'] | undefined;
    /**
     *   display name: 'Source Month'
     */
    readonly sourceMonth: $PropType['string'] | undefined;
    /**
     *   display name: 'Tip Amount'
     */
    readonly tipAmount: $PropType['double'] | undefined;
    /**
     *   display name: 'Total Amount'
     */
    readonly totalAmount: $PropType['double'] | undefined;
    /**
     *   display name: 'Trip Distance Miles'
     */
    readonly tripDistanceMiles: $PropType['double'] | undefined;
    /**
     *   display name: 'Trip Duration Seconds'
     */
    readonly tripDurationSeconds: $PropType['long'] | undefined;
    /**
     *   display name: 'Trip ID'
     */
    readonly tripId: $PropType['string'];
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<TaxiTrip, TaxiTrip.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof TaxiTrip.Props = keyof TaxiTrip.Props,
  > = $Osdk.Instance<TaxiTrip, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof TaxiTrip.Props = keyof TaxiTrip.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface TaxiTrip extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'TaxiTrip';
  primaryKeyApiName: 'tripId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: TaxiTrip.ObjectSet;
    props: TaxiTrip.Props;
    linksType: TaxiTrip.Links;
    strictProps: TaxiTrip.StrictProps;
    apiName: 'TaxiTrip';
    description: undefined;
    displayName: 'Taxi Trip';
    icon: {
      color: '#000000';
      name: 'cube';
      type: 'blueprint';
    };
    implements: [];
    interfaceMap: {};
    inverseInterfaceMap: {};
    links: {};
    pluralDisplayName: 'Taxi Trips';
    primaryKeyApiName: 'tripId';
    primaryKeyType: 'string';
    properties: {
      /**
       *   display name: 'Dropoff At'
       */
      dropoffAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   display name: 'Dropoff Location ID'
       */
      dropoffLocationId: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   display name: 'Event Time'
       */
      eventTime: $PropertyDef<'timestamp', 'non-nullable', 'single'>;
      /**
       *   display name: 'Fare Amount'
       */
      fareAmount: $PropertyDef<'double', 'nullable', 'single'>;
      /**
       *   display name: 'Payment Type'
       */
      paymentType: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   display name: 'Payment Type Label'
       */
      paymentTypeLabel: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   display name: 'Pickup At'
       */
      pickupAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   display name: 'Pickup Location ID'
       */
      pickupLocationId: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   display name: 'Service Type'
       */
      serviceType: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   display name: 'Service Type Label'
       */
      serviceTypeLabel: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   display name: 'Source Month'
       */
      sourceMonth: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   display name: 'Tip Amount'
       */
      tipAmount: $PropertyDef<'double', 'nullable', 'single'>;
      /**
       *   display name: 'Total Amount'
       */
      totalAmount: $PropertyDef<'double', 'nullable', 'single'>;
      /**
       *   display name: 'Trip Distance Miles'
       */
      tripDistanceMiles: $PropertyDef<'double', 'nullable', 'single'>;
      /**
       *   display name: 'Trip Duration Seconds'
       */
      tripDurationSeconds: $PropertyDef<'long', 'nullable', 'single'>;
      /**
       *   display name: 'Trip ID'
       */
      tripId: $PropertyDef<'string', 'non-nullable', 'single'>;
    };
    rid: 'ri.gs.objectType.workspace.1055.TaxiTrip';
    status: 'ACTIVE';
    titleProperty: 'tripId';
    type: 'object';
    typeKind: undefined;
    visibility: 'NORMAL';
  };
}

export const TaxiTrip = {
  type: 'object',
  apiName: 'TaxiTrip',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'tripId',
  primaryKeyType: 'string',
  __DefinitionMetadata: {
    type: 'object',
    apiName: 'TaxiTrip',
    primaryKeyApiName: 'tripId',
    primaryKeyType: 'string',
    links: {},
    properties: {
      dropoffAt: { displayName: 'Dropoff At', multiplicity: false, type: 'timestamp', nullable: true },
      dropoffLocationId: { displayName: 'Dropoff Location ID', multiplicity: false, type: 'integer', nullable: true },
      eventTime: { displayName: 'Event Time', multiplicity: false, type: 'timestamp', nullable: false },
      fareAmount: { displayName: 'Fare Amount', multiplicity: false, type: 'double', nullable: true },
      paymentType: { displayName: 'Payment Type', multiplicity: false, type: 'string', nullable: true },
      paymentTypeLabel: { displayName: 'Payment Type Label', multiplicity: false, type: 'string', nullable: true },
      pickupAt: { displayName: 'Pickup At', multiplicity: false, type: 'timestamp', nullable: true },
      pickupLocationId: { displayName: 'Pickup Location ID', multiplicity: false, type: 'integer', nullable: true },
      serviceType: { displayName: 'Service Type', multiplicity: false, type: 'string', nullable: false },
      serviceTypeLabel: { displayName: 'Service Type Label', multiplicity: false, type: 'string', nullable: false },
      sourceMonth: { displayName: 'Source Month', multiplicity: false, type: 'string', nullable: true },
      tipAmount: { displayName: 'Tip Amount', multiplicity: false, type: 'double', nullable: true },
      totalAmount: { displayName: 'Total Amount', multiplicity: false, type: 'double', nullable: true },
      tripDistanceMiles: { displayName: 'Trip Distance Miles', multiplicity: false, type: 'double', nullable: true },
      tripDurationSeconds: { displayName: 'Trip Duration Seconds', multiplicity: false, type: 'long', nullable: true },
      tripId: { displayName: 'Trip ID', multiplicity: false, type: 'string', nullable: false },
    },
    implements: [],
    interfaceMap: {},
    inverseInterfaceMap: {},
    icon: { color: '#000000', name: 'cube', type: 'blueprint' },
    titleProperty: 'tripId',
    displayName: 'Taxi Trip',
    pluralDisplayName: 'Taxi Trips',
    status: 'ACTIVE',
    rid: 'ri.gs.objectType.workspace.1055.TaxiTrip',
    visibility: 'NORMAL',
  } as unknown as NonNullable<TaxiTrip['__DefinitionMetadata']>,
  internalDoNotUseMetadata: {
    rid: 'ri.gs.objectType.workspace.1055.TaxiTrip',
  },
} satisfies TaxiTrip & { internalDoNotUseMetadata: { rid: string } } as TaxiTrip;
