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

export namespace ZonePairFlow {
  export type PropertyKeys =
    | 'avgAmountPerMile'
    | 'avgTotalAmount'
    | 'avgTripDurationSeconds'
    | 'dropoffBorough'
    | 'dropoffLocationId'
    | 'dropoffServiceZone'
    | 'dropoffZoneName'
    | 'pickupBorough'
    | 'pickupLocationId'
    | 'pickupServiceZone'
    | 'pickupZoneName'
    | 'serviceType'
    | 'serviceTypeLabel'
    | 'totalDistanceMiles'
    | 'totalRevenue'
    | 'tripCount'
    | 'zonePairFlowId';

  export interface Links {
    readonly zonePairFlowDropoffZone: TaxiZone.ObjectSet;
    readonly zonePairFlowPickupZone: TaxiZone.ObjectSet;
  }

  export interface Props {
    /**
     *   display name: 'Average Amount Per Mile'
     */
    readonly avgAmountPerMile: $PropType['double'] | undefined;
    /**
     *   display name: 'Average Total Amount'
     */
    readonly avgTotalAmount: $PropType['double'] | undefined;
    /**
     *   display name: 'Average Trip Duration Seconds'
     */
    readonly avgTripDurationSeconds: $PropType['double'] | undefined;
    /**
     *   display name: 'Dropoff Borough'
     */
    readonly dropoffBorough: $PropType['string'] | undefined;
    /**
     *   display name: 'Dropoff Location ID'
     */
    readonly dropoffLocationId: $PropType['integer'] | undefined;
    /**
     *   display name: 'Dropoff Service Zone'
     */
    readonly dropoffServiceZone: $PropType['string'] | undefined;
    /**
     *   display name: 'Dropoff Zone Name'
     */
    readonly dropoffZoneName: $PropType['string'] | undefined;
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
     *   display name: 'Service Type'
     */
    readonly serviceType: $PropType['string'] | undefined;
    /**
     *   display name: 'Service Type Label'
     */
    readonly serviceTypeLabel: $PropType['string'] | undefined;
    /**
     *   display name: 'Total Distance Miles'
     */
    readonly totalDistanceMiles: $PropType['double'] | undefined;
    /**
     *   display name: 'Total Revenue'
     */
    readonly totalRevenue: $PropType['double'] | undefined;
    /**
     *   display name: 'Trip Count'
     */
    readonly tripCount: $PropType['long'] | undefined;
    /**
     *   display name: 'Zone Pair Flow ID'
     */
    readonly zonePairFlowId: $PropType['string'];
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<ZonePairFlow, ZonePairFlow.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof ZonePairFlow.Props = keyof ZonePairFlow.Props,
  > = $Osdk.Instance<ZonePairFlow, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof ZonePairFlow.Props = keyof ZonePairFlow.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface ZonePairFlow extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'ZonePairFlow';
  primaryKeyApiName: 'zonePairFlowId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: ZonePairFlow.ObjectSet;
    props: ZonePairFlow.Props;
    linksType: ZonePairFlow.Links;
    strictProps: ZonePairFlow.StrictProps;
    apiName: 'ZonePairFlow';
    description: undefined;
    displayName: 'Zone Pair Flow';
    icon: {
      color: '#000000';
      name: 'cube';
      type: 'blueprint';
    };
    implements: [];
    interfaceMap: {};
    inverseInterfaceMap: {};
    links: {
      zonePairFlowDropoffZone: $ObjectMetadata.Link<TaxiZone, true>;
      zonePairFlowPickupZone: $ObjectMetadata.Link<TaxiZone, true>;
    };
    pluralDisplayName: 'Zone Pair Flows';
    primaryKeyApiName: 'zonePairFlowId';
    primaryKeyType: 'string';
    properties: {
      /**
       *   display name: 'Average Amount Per Mile'
       */
      avgAmountPerMile: $PropertyDef<'double', 'nullable', 'single'>;
      /**
       *   display name: 'Average Total Amount'
       */
      avgTotalAmount: $PropertyDef<'double', 'nullable', 'single'>;
      /**
       *   display name: 'Average Trip Duration Seconds'
       */
      avgTripDurationSeconds: $PropertyDef<'double', 'nullable', 'single'>;
      /**
       *   display name: 'Dropoff Borough'
       */
      dropoffBorough: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   display name: 'Dropoff Location ID'
       */
      dropoffLocationId: $PropertyDef<'integer', 'non-nullable', 'single'>;
      /**
       *   display name: 'Dropoff Service Zone'
       */
      dropoffServiceZone: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   display name: 'Dropoff Zone Name'
       */
      dropoffZoneName: $PropertyDef<'string', 'nullable', 'single'>;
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
       *   display name: 'Service Type'
       */
      serviceType: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   display name: 'Service Type Label'
       */
      serviceTypeLabel: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   display name: 'Total Distance Miles'
       */
      totalDistanceMiles: $PropertyDef<'double', 'nullable', 'single'>;
      /**
       *   display name: 'Total Revenue'
       */
      totalRevenue: $PropertyDef<'double', 'nullable', 'single'>;
      /**
       *   display name: 'Trip Count'
       */
      tripCount: $PropertyDef<'long', 'non-nullable', 'single'>;
      /**
       *   display name: 'Zone Pair Flow ID'
       */
      zonePairFlowId: $PropertyDef<'string', 'non-nullable', 'single'>;
    };
    rid: 'ri.gs.objectType.workspace.1055.ZonePairFlow';
    status: 'ACTIVE';
    titleProperty: 'zonePairFlowId';
    type: 'object';
    typeKind: undefined;
    visibility: 'NORMAL';
  };
}

export const ZonePairFlow = {
  type: 'object',
  apiName: 'ZonePairFlow',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'zonePairFlowId',
  primaryKeyType: 'string',
  __DefinitionMetadata: {
    type: 'object',
    apiName: 'ZonePairFlow',
    primaryKeyApiName: 'zonePairFlowId',
    primaryKeyType: 'string',
    links: {
      zonePairFlowDropoffZone: {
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
      zonePairFlowPickupZone: {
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
      avgTotalAmount: { displayName: 'Average Total Amount', multiplicity: false, type: 'double', nullable: true },
      avgTripDurationSeconds: {
        displayName: 'Average Trip Duration Seconds',
        multiplicity: false,
        type: 'double',
        nullable: true,
      },
      dropoffBorough: { displayName: 'Dropoff Borough', multiplicity: false, type: 'string', nullable: true },
      dropoffLocationId: { displayName: 'Dropoff Location ID', multiplicity: false, type: 'integer', nullable: false },
      dropoffServiceZone: { displayName: 'Dropoff Service Zone', multiplicity: false, type: 'string', nullable: true },
      dropoffZoneName: { displayName: 'Dropoff Zone Name', multiplicity: false, type: 'string', nullable: true },
      pickupBorough: { displayName: 'Pickup Borough', multiplicity: false, type: 'string', nullable: true },
      pickupLocationId: { displayName: 'Pickup Location ID', multiplicity: false, type: 'integer', nullable: false },
      pickupServiceZone: { displayName: 'Pickup Service Zone', multiplicity: false, type: 'string', nullable: true },
      pickupZoneName: { displayName: 'Pickup Zone Name', multiplicity: false, type: 'string', nullable: true },
      serviceType: { displayName: 'Service Type', multiplicity: false, type: 'string', nullable: false },
      serviceTypeLabel: { displayName: 'Service Type Label', multiplicity: false, type: 'string', nullable: false },
      totalDistanceMiles: { displayName: 'Total Distance Miles', multiplicity: false, type: 'double', nullable: true },
      totalRevenue: { displayName: 'Total Revenue', multiplicity: false, type: 'double', nullable: true },
      tripCount: { displayName: 'Trip Count', multiplicity: false, type: 'long', nullable: false },
      zonePairFlowId: { displayName: 'Zone Pair Flow ID', multiplicity: false, type: 'string', nullable: false },
    },
    implements: [],
    interfaceMap: {},
    inverseInterfaceMap: {},
    icon: { color: '#000000', name: 'cube', type: 'blueprint' },
    titleProperty: 'zonePairFlowId',
    displayName: 'Zone Pair Flow',
    pluralDisplayName: 'Zone Pair Flows',
    status: 'ACTIVE',
    rid: 'ri.gs.objectType.workspace.1055.ZonePairFlow',
    visibility: 'NORMAL',
  } as unknown as NonNullable<ZonePairFlow['__DefinitionMetadata']>,
  internalDoNotUseMetadata: {
    rid: 'ri.gs.objectType.workspace.1055.ZonePairFlow',
  },
} satisfies ZonePairFlow & { internalDoNotUseMetadata: { rid: string } } as ZonePairFlow;
