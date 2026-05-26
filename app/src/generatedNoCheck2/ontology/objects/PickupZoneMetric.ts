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

export namespace PickupZoneMetric {
  export type PropertyKeys =
    | 'avgAmountPerMile'
    | 'avgFareAmount'
    | 'avgTotalAmount'
    | 'avgTripDurationSeconds'
    | 'demandTier'
    | 'pickupBorough'
    | 'pickupLocationId'
    | 'pickupServiceZone'
    | 'pickupZoneMetricId'
    | 'pickupZoneName'
    | 'serviceType'
    | 'serviceTypeLabel'
    | 'totalRevenue'
    | 'tripCount';

  export interface Links {
    readonly pickupZoneMetricTaxiZone: $SingleLinkAccessor<TaxiZone>;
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
     *   display name: 'Demand Tier'
     */
    readonly demandTier: $PropType['string'] | undefined;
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
     *   display name: 'Pickup Zone Metric ID'
     */
    readonly pickupZoneMetricId: $PropType['string'];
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
     *   display name: 'Total Revenue'
     */
    readonly totalRevenue: $PropType['double'] | undefined;
    /**
     *   display name: 'Trip Count'
     */
    readonly tripCount: $PropType['long'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<PickupZoneMetric, PickupZoneMetric.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof PickupZoneMetric.Props = keyof PickupZoneMetric.Props,
  > = $Osdk.Instance<PickupZoneMetric, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof PickupZoneMetric.Props = keyof PickupZoneMetric.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface PickupZoneMetric extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'PickupZoneMetric';
  primaryKeyApiName: 'pickupZoneMetricId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: PickupZoneMetric.ObjectSet;
    props: PickupZoneMetric.Props;
    linksType: PickupZoneMetric.Links;
    strictProps: PickupZoneMetric.StrictProps;
    apiName: 'PickupZoneMetric';
    description: undefined;
    displayName: 'Pickup Zone Metric';
    icon: {
      color: '#000000';
      name: 'cube';
      type: 'blueprint';
    };
    implements: [];
    interfaceMap: {};
    inverseInterfaceMap: {};
    links: {
      pickupZoneMetricTaxiZone: $ObjectMetadata.Link<TaxiZone, false>;
    };
    pluralDisplayName: 'Pickup Zone Metrics';
    primaryKeyApiName: 'pickupZoneMetricId';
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
       *   display name: 'Demand Tier'
       */
      demandTier: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   display name: 'Pickup Borough'
       */
      pickupBorough: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   display name: 'Pickup Location ID'
       */
      pickupLocationId: $PropertyDef<'integer', 'non-nullable', 'single'>;
      /**
       *   display name: 'Pickup Service Zone'
       */
      pickupServiceZone: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   display name: 'Pickup Zone Metric ID'
       */
      pickupZoneMetricId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   display name: 'Pickup Zone Name'
       */
      pickupZoneName: $PropertyDef<'string', 'non-nullable', 'single'>;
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
    };
    rid: 'ri.gs.objectType.workspace.1055.PickupZoneMetric';
    status: 'ACTIVE';
    titleProperty: 'pickupZoneName';
    type: 'object';
    typeKind: undefined;
    visibility: 'NORMAL';
  };
}

export const PickupZoneMetric = {
  type: 'object',
  apiName: 'PickupZoneMetric',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'pickupZoneMetricId',
  primaryKeyType: 'string',
  __DefinitionMetadata: {
    type: 'object',
    apiName: 'PickupZoneMetric',
    primaryKeyApiName: 'pickupZoneMetricId',
    primaryKeyType: 'string',
    links: {
      pickupZoneMetricTaxiZone: {
        multiplicity: false,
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
      demandTier: { displayName: 'Demand Tier', multiplicity: false, type: 'string', nullable: false },
      pickupBorough: { displayName: 'Pickup Borough', multiplicity: false, type: 'string', nullable: false },
      pickupLocationId: { displayName: 'Pickup Location ID', multiplicity: false, type: 'integer', nullable: false },
      pickupServiceZone: { displayName: 'Pickup Service Zone', multiplicity: false, type: 'string', nullable: false },
      pickupZoneMetricId: {
        displayName: 'Pickup Zone Metric ID',
        multiplicity: false,
        type: 'string',
        nullable: false,
      },
      pickupZoneName: { displayName: 'Pickup Zone Name', multiplicity: false, type: 'string', nullable: false },
      serviceType: { displayName: 'Service Type', multiplicity: false, type: 'string', nullable: false },
      serviceTypeLabel: { displayName: 'Service Type Label', multiplicity: false, type: 'string', nullable: false },
      totalRevenue: { displayName: 'Total Revenue', multiplicity: false, type: 'double', nullable: true },
      tripCount: {
        displayName: 'Trip Count',
        multiplicity: false,
        type: 'long',
        nullable: false,
        conditionalFormatting: {
          rules: [
            {
              condition: { operator: 'greaterThanOrEqual', property: 'tripCount', value: 1000000 },
              label: 'High',
              style: { backgroundColor: '#8a2f2b', icon: 'warning-sign', textColor: '#ffffff' },
              type: 'standard',
            },
            {
              condition: { operator: 'between', property: 'tripCount', value: [250000, 999999] },
              label: 'Medium',
              style: { backgroundColor: '#7c5f15', icon: 'time', textColor: '#ffffff' },
              type: 'standard',
            },
            {
              label: 'Low',
              style: { backgroundColor: '#2d6a45', icon: 'tick-circle', textColor: '#ffffff' },
              type: 'alwaysTrue',
            },
          ],
        },
      },
    },
    implements: [],
    interfaceMap: {},
    inverseInterfaceMap: {},
    icon: { color: '#000000', name: 'cube', type: 'blueprint' },
    titleProperty: 'pickupZoneName',
    displayName: 'Pickup Zone Metric',
    pluralDisplayName: 'Pickup Zone Metrics',
    status: 'ACTIVE',
    rid: 'ri.gs.objectType.workspace.1055.PickupZoneMetric',
    visibility: 'NORMAL',
  } as unknown as NonNullable<PickupZoneMetric['__DefinitionMetadata']>,
  internalDoNotUseMetadata: {
    rid: 'ri.gs.objectType.workspace.1055.PickupZoneMetric',
  },
} satisfies PickupZoneMetric & { internalDoNotUseMetadata: { rid: string } } as PickupZoneMetric;
