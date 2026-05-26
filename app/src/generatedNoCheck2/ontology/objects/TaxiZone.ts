import type { PropertyDef as $PropertyDef } from '@gsoftware/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import type { ZonePairFlow } from './ZonePairFlow.js';
import type { DropoffZoneMetric } from './DropoffZoneMetric.js';
import type { ZoneHourState } from './ZoneHourState.js';
import type { ZonePaymentState } from './ZonePaymentState.js';
import type { PickupZoneMetric } from './PickupZoneMetric.js';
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

export namespace TaxiZone {
  export type PropertyKeys =
    | 'borough'
    | 'centroidLatitude'
    | 'centroidLongitude'
    | 'geometryGeojson'
    | 'locationId'
    | 'serviceZone'
    | 'totalRevenueSeries'
    | 'tripCountSeries'
    | 'zoneName';

  export interface Links {
    readonly taxiZoneDropoffFlows: $SingleLinkAccessor<ZonePairFlow>;
    readonly taxiZoneDropoffMetrics: DropoffZoneMetric.ObjectSet;
    readonly taxiZoneHourStates: $SingleLinkAccessor<ZoneHourState>;
    readonly taxiZonePaymentStates: $SingleLinkAccessor<ZonePaymentState>;
    readonly taxiZonePickupFlows: $SingleLinkAccessor<ZonePairFlow>;
    readonly taxiZonePickupMetrics: PickupZoneMetric.ObjectSet;
  }

  export interface Props {
    /**
     *   display name: 'Borough'
     */
    readonly borough: $PropType['string'] | undefined;
    /**
     *   display name: 'Centroid Latitude'
     */
    readonly centroidLatitude: $PropType['double'] | undefined;
    /**
     *   display name: 'Centroid Longitude'
     */
    readonly centroidLongitude: $PropType['double'] | undefined;
    /**
     *   display name: 'Geometry GeoJSON'
     */
    readonly geometryGeojson: $PropType['string'] | undefined;
    /**
     *   display name: 'Location ID'
     */
    readonly locationId: $PropType['integer'];
    /**
     *   display name: 'Service Zone'
     */
    readonly serviceZone: $PropType['string'] | undefined;
    /**
     *   display name: 'Total Revenue Series'
     */
    readonly totalRevenueSeries: $PropType['numericTimeseries'] | undefined;
    /**
     *   display name: 'Trip Count Series'
     */
    readonly tripCountSeries: $PropType['numericTimeseries'] | undefined;
    /**
     *   display name: 'Zone Name'
     */
    readonly zoneName: $PropType['string'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<TaxiZone, TaxiZone.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof TaxiZone.Props = keyof TaxiZone.Props,
  > = $Osdk.Instance<TaxiZone, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof TaxiZone.Props = keyof TaxiZone.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface TaxiZone extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'TaxiZone';
  primaryKeyApiName: 'locationId';
  primaryKeyType: 'integer';
  __DefinitionMetadata?: {
    objectSet: TaxiZone.ObjectSet;
    props: TaxiZone.Props;
    linksType: TaxiZone.Links;
    strictProps: TaxiZone.StrictProps;
    apiName: 'TaxiZone';
    description: undefined;
    displayName: 'Taxi Zone';
    icon: {
      color: '#000000';
      name: 'cube';
      type: 'blueprint';
    };
    implements: [];
    interfaceMap: {};
    inverseInterfaceMap: {};
    links: {
      taxiZoneDropoffFlows: $ObjectMetadata.Link<ZonePairFlow, false>;
      taxiZoneDropoffMetrics: $ObjectMetadata.Link<DropoffZoneMetric, true>;
      taxiZoneHourStates: $ObjectMetadata.Link<ZoneHourState, false>;
      taxiZonePaymentStates: $ObjectMetadata.Link<ZonePaymentState, false>;
      taxiZonePickupFlows: $ObjectMetadata.Link<ZonePairFlow, false>;
      taxiZonePickupMetrics: $ObjectMetadata.Link<PickupZoneMetric, true>;
    };
    pluralDisplayName: 'Taxi Zones';
    primaryKeyApiName: 'locationId';
    primaryKeyType: 'integer';
    properties: {
      /**
       *   display name: 'Borough'
       */
      borough: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   display name: 'Centroid Latitude'
       */
      centroidLatitude: $PropertyDef<'double', 'nullable', 'single'>;
      /**
       *   display name: 'Centroid Longitude'
       */
      centroidLongitude: $PropertyDef<'double', 'nullable', 'single'>;
      /**
       *   display name: 'Geometry GeoJSON'
       */
      geometryGeojson: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   display name: 'Location ID'
       */
      locationId: $PropertyDef<'integer', 'non-nullable', 'single'>;
      /**
       *   display name: 'Service Zone'
       */
      serviceZone: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   display name: 'Total Revenue Series'
       */
      totalRevenueSeries: $PropertyDef<'numericTimeseries', 'nullable', 'single'>;
      /**
       *   display name: 'Trip Count Series'
       */
      tripCountSeries: $PropertyDef<'numericTimeseries', 'nullable', 'single'>;
      /**
       *   display name: 'Zone Name'
       */
      zoneName: $PropertyDef<'string', 'non-nullable', 'single'>;
    };
    rid: 'ri.gs.objectType.workspace.1055.TaxiZone';
    status: 'ACTIVE';
    titleProperty: 'zoneName';
    type: 'object';
    typeKind: undefined;
    visibility: 'NORMAL';
  };
}

export const TaxiZone = {
  type: 'object',
  apiName: 'TaxiZone',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'locationId',
  primaryKeyType: 'integer',
  __DefinitionMetadata: {
    type: 'object',
    apiName: 'TaxiZone',
    primaryKeyApiName: 'locationId',
    primaryKeyType: 'integer',
    links: {
      taxiZoneDropoffFlows: {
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
        targetType: 'ZonePairFlow',
      },
      taxiZoneDropoffMetrics: {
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
        targetType: 'DropoffZoneMetric',
      },
      taxiZoneHourStates: {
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
        targetType: 'ZoneHourState',
      },
      taxiZonePaymentStates: {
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
        targetType: 'ZonePaymentState',
      },
      taxiZonePickupFlows: {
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
        targetType: 'ZonePairFlow',
      },
      taxiZonePickupMetrics: {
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
        targetType: 'PickupZoneMetric',
      },
    },
    properties: {
      borough: { displayName: 'Borough', multiplicity: false, type: 'string', nullable: false },
      centroidLatitude: { displayName: 'Centroid Latitude', multiplicity: false, type: 'double', nullable: true },
      centroidLongitude: { displayName: 'Centroid Longitude', multiplicity: false, type: 'double', nullable: true },
      geometryGeojson: { displayName: 'Geometry GeoJSON', multiplicity: false, type: 'string', nullable: true },
      locationId: { displayName: 'Location ID', multiplicity: false, type: 'integer', nullable: false },
      serviceZone: { displayName: 'Service Zone', multiplicity: false, type: 'string', nullable: false },
      totalRevenueSeries: {
        displayName: 'Total Revenue Series',
        multiplicity: false,
        type: 'numericTimeseries',
        nullable: true,
      },
      tripCountSeries: {
        displayName: 'Trip Count Series',
        multiplicity: false,
        type: 'numericTimeseries',
        nullable: true,
      },
      zoneName: { displayName: 'Zone Name', multiplicity: false, type: 'string', nullable: false },
    },
    implements: [],
    interfaceMap: {},
    inverseInterfaceMap: {},
    icon: { color: '#000000', name: 'cube', type: 'blueprint' },
    titleProperty: 'zoneName',
    displayName: 'Taxi Zone',
    pluralDisplayName: 'Taxi Zones',
    status: 'ACTIVE',
    rid: 'ri.gs.objectType.workspace.1055.TaxiZone',
    visibility: 'NORMAL',
  } as unknown as NonNullable<TaxiZone['__DefinitionMetadata']>,
  internalDoNotUseMetadata: {
    rid: 'ri.gs.objectType.workspace.1055.TaxiZone',
  },
} satisfies TaxiZone & { internalDoNotUseMetadata: { rid: string } } as TaxiZone;
