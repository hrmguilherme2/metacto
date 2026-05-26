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

export namespace DropoffZoneMetric {
  export type PropertyKeys =
    | 'avgAmountPerMile'
    | 'avgFareAmount'
    | 'avgTotalAmount'
    | 'avgTripDurationSeconds'
    | 'dropoffBorough'
    | 'dropoffLocationId'
    | 'dropoffServiceZone'
    | 'dropoffZoneMetricId'
    | 'dropoffZoneName'
    | 'serviceType'
    | 'serviceTypeLabel'
    | 'totalRevenue'
    | 'tripCount';

  export interface Links {
    readonly dropoffZoneMetricTaxiZone: $SingleLinkAccessor<TaxiZone>;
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
     *   display name: 'Dropoff Zone Metric ID'
     */
    readonly dropoffZoneMetricId: $PropType['string'];
    /**
     *   display name: 'Dropoff Zone Name'
     */
    readonly dropoffZoneName: $PropType['string'] | undefined;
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

  export interface ObjectSet extends $ObjectSet<DropoffZoneMetric, DropoffZoneMetric.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof DropoffZoneMetric.Props = keyof DropoffZoneMetric.Props,
  > = $Osdk.Instance<DropoffZoneMetric, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof DropoffZoneMetric.Props = keyof DropoffZoneMetric.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface DropoffZoneMetric extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'DropoffZoneMetric';
  primaryKeyApiName: 'dropoffZoneMetricId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: DropoffZoneMetric.ObjectSet;
    props: DropoffZoneMetric.Props;
    linksType: DropoffZoneMetric.Links;
    strictProps: DropoffZoneMetric.StrictProps;
    apiName: 'DropoffZoneMetric';
    description: undefined;
    displayName: 'Dropoff Zone Metric';
    icon: {
      color: '#000000';
      name: 'cube';
      type: 'blueprint';
    };
    implements: [];
    interfaceMap: {};
    inverseInterfaceMap: {};
    links: {
      dropoffZoneMetricTaxiZone: $ObjectMetadata.Link<TaxiZone, false>;
    };
    pluralDisplayName: 'Dropoff Zone Metrics';
    primaryKeyApiName: 'dropoffZoneMetricId';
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
       *   display name: 'Dropoff Borough'
       */
      dropoffBorough: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   display name: 'Dropoff Location ID'
       */
      dropoffLocationId: $PropertyDef<'integer', 'non-nullable', 'single'>;
      /**
       *   display name: 'Dropoff Service Zone'
       */
      dropoffServiceZone: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   display name: 'Dropoff Zone Metric ID'
       */
      dropoffZoneMetricId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   display name: 'Dropoff Zone Name'
       */
      dropoffZoneName: $PropertyDef<'string', 'non-nullable', 'single'>;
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
    rid: 'ri.gs.objectType.workspace.1055.DropoffZoneMetric';
    status: 'ACTIVE';
    titleProperty: 'dropoffZoneName';
    type: 'object';
    typeKind: undefined;
    visibility: 'NORMAL';
  };
}

export const DropoffZoneMetric = {
  type: 'object',
  apiName: 'DropoffZoneMetric',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'dropoffZoneMetricId',
  primaryKeyType: 'string',
  __DefinitionMetadata: {
    type: 'object',
    apiName: 'DropoffZoneMetric',
    primaryKeyApiName: 'dropoffZoneMetricId',
    primaryKeyType: 'string',
    links: {
      dropoffZoneMetricTaxiZone: {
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
      dropoffBorough: { displayName: 'Dropoff Borough', multiplicity: false, type: 'string', nullable: false },
      dropoffLocationId: { displayName: 'Dropoff Location ID', multiplicity: false, type: 'integer', nullable: false },
      dropoffServiceZone: { displayName: 'Dropoff Service Zone', multiplicity: false, type: 'string', nullable: false },
      dropoffZoneMetricId: {
        displayName: 'Dropoff Zone Metric ID',
        multiplicity: false,
        type: 'string',
        nullable: false,
      },
      dropoffZoneName: { displayName: 'Dropoff Zone Name', multiplicity: false, type: 'string', nullable: false },
      serviceType: { displayName: 'Service Type', multiplicity: false, type: 'string', nullable: false },
      serviceTypeLabel: { displayName: 'Service Type Label', multiplicity: false, type: 'string', nullable: false },
      totalRevenue: { displayName: 'Total Revenue', multiplicity: false, type: 'double', nullable: true },
      tripCount: { displayName: 'Trip Count', multiplicity: false, type: 'long', nullable: false },
    },
    implements: [],
    interfaceMap: {},
    inverseInterfaceMap: {},
    icon: { color: '#000000', name: 'cube', type: 'blueprint' },
    titleProperty: 'dropoffZoneName',
    displayName: 'Dropoff Zone Metric',
    pluralDisplayName: 'Dropoff Zone Metrics',
    status: 'ACTIVE',
    rid: 'ri.gs.objectType.workspace.1055.DropoffZoneMetric',
    visibility: 'NORMAL',
  } as unknown as NonNullable<DropoffZoneMetric['__DefinitionMetadata']>,
  internalDoNotUseMetadata: {
    rid: 'ri.gs.objectType.workspace.1055.DropoffZoneMetric',
  },
} satisfies DropoffZoneMetric & { internalDoNotUseMetadata: { rid: string } } as DropoffZoneMetric;
