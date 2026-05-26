import type { PropertyDef as $PropertyDef } from '@gsoftware/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import type { TaxiZone } from './TaxiZone.js';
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

export namespace ZoneHourState {
  export type PropertyKeys =
    | 'avgAmountPerMile'
    | 'avgFareAmount'
    | 'avgTotalAmount'
    | 'avgTripDurationSeconds'
    | 'bucketStart'
    | 'centroidLatitude'
    | 'centroidLongitude'
    | 'demandTier'
    | 'geometryGeojson'
    | 'operatingState'
    | 'pickupBorough'
    | 'pickupLocationId'
    | 'pickupServiceZone'
    | 'pickupZoneName'
    | 'recommendedAction'
    | 'serviceType'
    | 'serviceTypeLabel'
    | 'totalRevenue'
    | 'tripCount'
    | 'zoneHourStateId';

  export interface Links {
    readonly zoneHourStateTaxiZone: TaxiZone.ObjectSet;
  }

  export interface Props {
    /**
     *   display name: 'Average Amount Per Mile'
     */
    readonly avgAmountPerMile: $PropType['double'] | undefined;
    /**
     *   display name: 'Average Fare Amount'
     */
    readonly avgFareAmount: $PropType['double'] | undefined;
    /**
     *   display name: 'Average Total Amount'
     */
    readonly avgTotalAmount: $PropType['double'] | undefined;
    /**
     *   display name: 'Average Trip Duration Seconds'
     */
    readonly avgTripDurationSeconds: $PropType['double'] | undefined;
    /**
     *   display name: 'Bucket Start'
     */
    readonly bucketStart: $PropType['timestamp'] | undefined;
    /**
     *   display name: 'Centroid Latitude'
     */
    readonly centroidLatitude: $PropType['double'] | undefined;
    /**
     *   display name: 'Centroid Longitude'
     */
    readonly centroidLongitude: $PropType['double'] | undefined;
    /**
     *   display name: 'Demand Tier'
     */
    readonly demandTier: $PropType['string'] | undefined;
    /**
     *   display name: 'Geometry GeoJSON'
     */
    readonly geometryGeojson: $PropType['string'] | undefined;
    /**
     *   display name: 'Operating State'
     */
    readonly operatingState: $PropType['string'] | undefined;
    /**
     *   display name: 'Pickup Borough'
     */
    readonly pickupBorough: $PropType['string'] | undefined;
    /**
     *   display name: 'Pickup Location ID'
     */
    readonly pickupLocationId: $PropType['integer'] | undefined;
    /**
     *   display name: 'Pickup Service Zone'
     */
    readonly pickupServiceZone: $PropType['string'] | undefined;
    /**
     *   display name: 'Pickup Zone Name'
     */
    readonly pickupZoneName: $PropType['string'] | undefined;
    /**
     *   display name: 'Recommended Action'
     */
    readonly recommendedAction: $PropType['string'] | undefined;
    /**
     *   display name: 'Service Type'
     */
    readonly serviceType: $PropType['string'] | undefined;
    /**
     *   display name: 'Service Type Label'
     */
    readonly serviceTypeLabel: $PropType['string'] | undefined;
    /**
     *   display name: 'Total Revenue'
     */
    readonly totalRevenue: $PropType['double'] | undefined;
    /**
     *   display name: 'Trip Count'
     */
    readonly tripCount: $PropType['long'] | undefined;
    /**
     *   display name: 'Zone Hour State ID'
     */
    readonly zoneHourStateId: $PropType['string'];
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<ZoneHourState, ZoneHourState.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof ZoneHourState.Props = keyof ZoneHourState.Props,
  > = $Osdk.Instance<ZoneHourState, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof ZoneHourState.Props = keyof ZoneHourState.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface ZoneHourState extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'ZoneHourState';
  primaryKeyApiName: 'zoneHourStateId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: ZoneHourState.ObjectSet;
    props: ZoneHourState.Props;
    linksType: ZoneHourState.Links;
    strictProps: ZoneHourState.StrictProps;
    apiName: 'ZoneHourState';
    description: undefined;
    displayName: 'Zone Hour State';
    icon: {
      color: '#000000';
      name: 'cube';
      type: 'blueprint';
    };
    implements: [];
    interfaceMap: {};
    inverseInterfaceMap: {};
    links: {
      zoneHourStateTaxiZone: $ObjectMetadata.Link<TaxiZone, true>;
    };
    pluralDisplayName: 'Zone Hour States';
    primaryKeyApiName: 'zoneHourStateId';
    primaryKeyType: 'string';
    properties: {
      /**
       *   display name: 'Average Amount Per Mile'
       */
      avgAmountPerMile: $PropertyDef<'double', 'nullable', 'single'>;
      /**
       *   display name: 'Average Fare Amount'
       */
      avgFareAmount: $PropertyDef<'double', 'nullable', 'single'>;
      /**
       *   display name: 'Average Total Amount'
       */
      avgTotalAmount: $PropertyDef<'double', 'nullable', 'single'>;
      /**
       *   display name: 'Average Trip Duration Seconds'
       */
      avgTripDurationSeconds: $PropertyDef<'double', 'nullable', 'single'>;
      /**
       *   display name: 'Bucket Start'
       */
      bucketStart: $PropertyDef<'timestamp', 'non-nullable', 'single'>;
      /**
       *   display name: 'Centroid Latitude'
       */
      centroidLatitude: $PropertyDef<'double', 'nullable', 'single'>;
      /**
       *   display name: 'Centroid Longitude'
       */
      centroidLongitude: $PropertyDef<'double', 'nullable', 'single'>;
      /**
       *   display name: 'Demand Tier'
       */
      demandTier: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   display name: 'Geometry GeoJSON'
       */
      geometryGeojson: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   display name: 'Operating State'
       */
      operatingState: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   display name: 'Pickup Borough'
       */
      pickupBorough: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   display name: 'Pickup Location ID'
       */
      pickupLocationId: $PropertyDef<'integer', 'non-nullable', 'single'>;
      /**
       *   display name: 'Pickup Service Zone'
       */
      pickupServiceZone: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   display name: 'Pickup Zone Name'
       */
      pickupZoneName: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   display name: 'Recommended Action'
       */
      recommendedAction: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   display name: 'Service Type'
       */
      serviceType: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   display name: 'Service Type Label'
       */
      serviceTypeLabel: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   display name: 'Total Revenue'
       */
      totalRevenue: $PropertyDef<'double', 'nullable', 'single'>;
      /**
       *   display name: 'Trip Count'
       */
      tripCount: $PropertyDef<'long', 'non-nullable', 'single'>;
      /**
       *   display name: 'Zone Hour State ID'
       */
      zoneHourStateId: $PropertyDef<'string', 'non-nullable', 'single'>;
    };
    rid: 'ri.gs.objectType.workspace.1055.ZoneHourState';
    status: 'ACTIVE';
    titleProperty: 'pickupZoneName';
    type: 'object';
    typeKind: undefined;
    visibility: 'NORMAL';
  };
}

export const ZoneHourState = {
  type: 'object',
  apiName: 'ZoneHourState',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'zoneHourStateId',
  primaryKeyType: 'string',
  __DefinitionMetadata: {
    type: 'object',
    apiName: 'ZoneHourState',
    primaryKeyApiName: 'zoneHourStateId',
    primaryKeyType: 'string',
    links: {
      zoneHourStateTaxiZone: {
        multiplicity: true,
        spg: {
          bcFlags: {
            functional: false,
            inverseFunctional: false,
            reflexive: false,
            symmetric: false,
            transitive: false,
          },
        },
        targetType: 'TaxiZone',
      },
    },
    properties: {
      avgAmountPerMile: { displayName: 'Average Amount Per Mile', multiplicity: false, type: 'double', nullable: true },
      avgFareAmount: { displayName: 'Average Fare Amount', multiplicity: false, type: 'double', nullable: true },
      avgTotalAmount: { displayName: 'Average Total Amount', multiplicity: false, type: 'double', nullable: true },
      avgTripDurationSeconds: {
        displayName: 'Average Trip Duration Seconds',
        multiplicity: false,
        type: 'double',
        nullable: true,
      },
      bucketStart: { displayName: 'Bucket Start', multiplicity: false, type: 'timestamp', nullable: false },
      centroidLatitude: { displayName: 'Centroid Latitude', multiplicity: false, type: 'double', nullable: true },
      centroidLongitude: { displayName: 'Centroid Longitude', multiplicity: false, type: 'double', nullable: true },
      demandTier: { displayName: 'Demand Tier', multiplicity: false, type: 'string', nullable: false },
      geometryGeojson: { displayName: 'Geometry GeoJSON', multiplicity: false, type: 'string', nullable: true },
      operatingState: { displayName: 'Operating State', multiplicity: false, type: 'string', nullable: false },
      pickupBorough: { displayName: 'Pickup Borough', multiplicity: false, type: 'string', nullable: true },
      pickupLocationId: { displayName: 'Pickup Location ID', multiplicity: false, type: 'integer', nullable: false },
      pickupServiceZone: { displayName: 'Pickup Service Zone', multiplicity: false, type: 'string', nullable: true },
      pickupZoneName: { displayName: 'Pickup Zone Name', multiplicity: false, type: 'string', nullable: true },
      recommendedAction: { displayName: 'Recommended Action', multiplicity: false, type: 'string', nullable: false },
      serviceType: { displayName: 'Service Type', multiplicity: false, type: 'string', nullable: false },
      serviceTypeLabel: { displayName: 'Service Type Label', multiplicity: false, type: 'string', nullable: false },
      totalRevenue: { displayName: 'Total Revenue', multiplicity: false, type: 'double', nullable: true },
      tripCount: { displayName: 'Trip Count', multiplicity: false, type: 'long', nullable: false },
      zoneHourStateId: { displayName: 'Zone Hour State ID', multiplicity: false, type: 'string', nullable: false },
    },
    implements: [],
    interfaceMap: {},
    inverseInterfaceMap: {},
    icon: { color: '#000000', name: 'cube', type: 'blueprint' },
    titleProperty: 'pickupZoneName',
    displayName: 'Zone Hour State',
    pluralDisplayName: 'Zone Hour States',
    status: 'ACTIVE',
    rid: 'ri.gs.objectType.workspace.1055.ZoneHourState',
    visibility: 'NORMAL',
  } as unknown as NonNullable<ZoneHourState['__DefinitionMetadata']>,
  internalDoNotUseMetadata: {
    rid: 'ri.gs.objectType.workspace.1055.ZoneHourState',
  },
} satisfies ZoneHourState & { internalDoNotUseMetadata: { rid: string } } as ZoneHourState;
