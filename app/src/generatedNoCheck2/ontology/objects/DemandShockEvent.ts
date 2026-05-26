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

export namespace DemandShockEvent {
  export type PropertyKeys =
    | 'centroidLatitude'
    | 'centroidLongitude'
    | 'demandTier'
    | 'eventId'
    | 'eventTime'
    | 'operatingState'
    | 'pickupLocationId'
    | 'pickupZoneName'
    | 'recommendedAction'
    | 'totalRevenue'
    | 'tripCount'
    | 'zoneHourStateId';

  export type Links = {};

  export interface Props {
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
     *   display name: 'Event ID'
     */
    readonly eventId: $PropType['string'];
    /**
     *   display name: 'Event Time'
     */
    readonly eventTime: $PropType['timestamp'] | undefined;
    /**
     *   display name: 'Operating State'
     */
    readonly operatingState: $PropType['string'] | undefined;
    /**
     *   display name: 'Pickup Location ID'
     */
    readonly pickupLocationId: $PropType['integer'] | undefined;
    /**
     *   display name: 'Pickup Zone Name'
     */
    readonly pickupZoneName: $PropType['string'] | undefined;
    /**
     *   display name: 'Recommended Action'
     */
    readonly recommendedAction: $PropType['string'] | undefined;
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
    readonly zoneHourStateId: $PropType['string'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<DemandShockEvent, DemandShockEvent.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof DemandShockEvent.Props = keyof DemandShockEvent.Props,
  > = $Osdk.Instance<DemandShockEvent, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof DemandShockEvent.Props = keyof DemandShockEvent.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface DemandShockEvent extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'DemandShockEvent';
  primaryKeyApiName: 'eventId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: DemandShockEvent.ObjectSet;
    props: DemandShockEvent.Props;
    linksType: DemandShockEvent.Links;
    strictProps: DemandShockEvent.StrictProps;
    apiName: 'DemandShockEvent';
    description: undefined;
    displayName: 'Demand Shock Event';
    icon: {
      color: '#000000';
      name: 'cube';
      type: 'blueprint';
    };
    implements: [];
    interfaceMap: {};
    inverseInterfaceMap: {};
    links: {};
    pluralDisplayName: 'Demand Shock Events';
    primaryKeyApiName: 'eventId';
    primaryKeyType: 'string';
    properties: {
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
      demandTier: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   display name: 'Event ID'
       */
      eventId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   display name: 'Event Time'
       */
      eventTime: $PropertyDef<'timestamp', 'non-nullable', 'single'>;
      /**
       *   display name: 'Operating State'
       */
      operatingState: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   display name: 'Pickup Location ID'
       */
      pickupLocationId: $PropertyDef<'integer', 'non-nullable', 'single'>;
      /**
       *   display name: 'Pickup Zone Name'
       */
      pickupZoneName: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   display name: 'Recommended Action'
       */
      recommendedAction: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   display name: 'Total Revenue'
       */
      totalRevenue: $PropertyDef<'double', 'nullable', 'single'>;
      /**
       *   display name: 'Trip Count'
       */
      tripCount: $PropertyDef<'long', 'nullable', 'single'>;
      /**
       *   display name: 'Zone Hour State ID'
       */
      zoneHourStateId: $PropertyDef<'string', 'non-nullable', 'single'>;
    };
    rid: 'ri.gs.objectType.workspace.1055.DemandShockEvent';
    status: 'ACTIVE';
    titleProperty: 'operatingState';
    type: 'object';
    typeKind: undefined;
    visibility: 'NORMAL';
  };
}

export const DemandShockEvent = {
  type: 'object',
  apiName: 'DemandShockEvent',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'eventId',
  primaryKeyType: 'string',
  __DefinitionMetadata: {
    type: 'object',
    apiName: 'DemandShockEvent',
    primaryKeyApiName: 'eventId',
    primaryKeyType: 'string',
    links: {},
    properties: {
      centroidLatitude: { displayName: 'Centroid Latitude', multiplicity: false, type: 'double', nullable: true },
      centroidLongitude: { displayName: 'Centroid Longitude', multiplicity: false, type: 'double', nullable: true },
      demandTier: { displayName: 'Demand Tier', multiplicity: false, type: 'string', nullable: true },
      eventId: { displayName: 'Event ID', multiplicity: false, type: 'string', nullable: false },
      eventTime: { displayName: 'Event Time', multiplicity: false, type: 'timestamp', nullable: false },
      operatingState: { displayName: 'Operating State', multiplicity: false, type: 'string', nullable: false },
      pickupLocationId: { displayName: 'Pickup Location ID', multiplicity: false, type: 'integer', nullable: false },
      pickupZoneName: { displayName: 'Pickup Zone Name', multiplicity: false, type: 'string', nullable: true },
      recommendedAction: { displayName: 'Recommended Action', multiplicity: false, type: 'string', nullable: true },
      totalRevenue: { displayName: 'Total Revenue', multiplicity: false, type: 'double', nullable: true },
      tripCount: { displayName: 'Trip Count', multiplicity: false, type: 'long', nullable: true },
      zoneHourStateId: { displayName: 'Zone Hour State ID', multiplicity: false, type: 'string', nullable: false },
    },
    implements: [],
    interfaceMap: {},
    inverseInterfaceMap: {},
    icon: { color: '#000000', name: 'cube', type: 'blueprint' },
    titleProperty: 'operatingState',
    displayName: 'Demand Shock Event',
    pluralDisplayName: 'Demand Shock Events',
    status: 'ACTIVE',
    rid: 'ri.gs.objectType.workspace.1055.DemandShockEvent',
    visibility: 'NORMAL',
  } as unknown as NonNullable<DemandShockEvent['__DefinitionMetadata']>,
  internalDoNotUseMetadata: {
    rid: 'ri.gs.objectType.workspace.1055.DemandShockEvent',
  },
} satisfies DemandShockEvent & { internalDoNotUseMetadata: { rid: string } } as DemandShockEvent;
