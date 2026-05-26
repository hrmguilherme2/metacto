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

export namespace TripVolumeBucket {
  export type PropertyKeys =
    | 'avgFareAmount'
    | 'avgTotalAmount'
    | 'avgTripDurationSeconds'
    | 'bucketId'
    | 'bucketStart'
    | 'grain'
    | 'serviceType'
    | 'serviceTypeLabel'
    | 'totalRevenue'
    | 'tripCount';

  export type Links = {};

  export interface Props {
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
     *   display name: 'Bucket ID'
     */
    readonly bucketId: $PropType['string'];
    /**
     *   display name: 'Bucket Start'
     */
    readonly bucketStart: $PropType['timestamp'] | undefined;
    /**
     *   display name: 'Aggregation Grain'
     */
    readonly grain: $PropType['string'] | undefined;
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

  export interface ObjectSet extends $ObjectSet<TripVolumeBucket, TripVolumeBucket.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof TripVolumeBucket.Props = keyof TripVolumeBucket.Props,
  > = $Osdk.Instance<TripVolumeBucket, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof TripVolumeBucket.Props = keyof TripVolumeBucket.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface TripVolumeBucket extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'TripVolumeBucket';
  primaryKeyApiName: 'bucketId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: TripVolumeBucket.ObjectSet;
    props: TripVolumeBucket.Props;
    linksType: TripVolumeBucket.Links;
    strictProps: TripVolumeBucket.StrictProps;
    apiName: 'TripVolumeBucket';
    description: undefined;
    displayName: 'Trip Volume Bucket';
    icon: {
      color: '#000000';
      name: 'cube';
      type: 'blueprint';
    };
    implements: [];
    interfaceMap: {};
    inverseInterfaceMap: {};
    links: {};
    pluralDisplayName: 'Trip Volume Buckets';
    primaryKeyApiName: 'bucketId';
    primaryKeyType: 'string';
    properties: {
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
       *   display name: 'Bucket ID'
       */
      bucketId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   display name: 'Bucket Start'
       */
      bucketStart: $PropertyDef<'timestamp', 'non-nullable', 'single'>;
      /**
       *   display name: 'Aggregation Grain'
       */
      grain: $PropertyDef<'string', 'non-nullable', 'single'>;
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
    rid: 'ri.gs.objectType.workspace.1055.TripVolumeBucket';
    status: 'ACTIVE';
    titleProperty: 'bucketId';
    type: 'object';
    typeKind: undefined;
    visibility: 'NORMAL';
  };
}

export const TripVolumeBucket = {
  type: 'object',
  apiName: 'TripVolumeBucket',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'bucketId',
  primaryKeyType: 'string',
  __DefinitionMetadata: {
    type: 'object',
    apiName: 'TripVolumeBucket',
    primaryKeyApiName: 'bucketId',
    primaryKeyType: 'string',
    links: {},
    properties: {
      avgFareAmount: { displayName: 'Average Fare Amount', multiplicity: false, type: 'double', nullable: true },
      avgTotalAmount: { displayName: 'Average Total Amount', multiplicity: false, type: 'double', nullable: true },
      avgTripDurationSeconds: {
        displayName: 'Average Trip Duration Seconds',
        multiplicity: false,
        type: 'double',
        nullable: true,
      },
      bucketId: { displayName: 'Bucket ID', multiplicity: false, type: 'string', nullable: false },
      bucketStart: { displayName: 'Bucket Start', multiplicity: false, type: 'timestamp', nullable: false },
      grain: { displayName: 'Aggregation Grain', multiplicity: false, type: 'string', nullable: false },
      serviceType: { displayName: 'Service Type', multiplicity: false, type: 'string', nullable: false },
      serviceTypeLabel: { displayName: 'Service Type Label', multiplicity: false, type: 'string', nullable: false },
      totalRevenue: { displayName: 'Total Revenue', multiplicity: false, type: 'double', nullable: true },
      tripCount: { displayName: 'Trip Count', multiplicity: false, type: 'long', nullable: false },
    },
    implements: [],
    interfaceMap: {},
    inverseInterfaceMap: {},
    icon: { color: '#000000', name: 'cube', type: 'blueprint' },
    titleProperty: 'bucketId',
    displayName: 'Trip Volume Bucket',
    pluralDisplayName: 'Trip Volume Buckets',
    status: 'ACTIVE',
    rid: 'ri.gs.objectType.workspace.1055.TripVolumeBucket',
    visibility: 'NORMAL',
  } as unknown as NonNullable<TripVolumeBucket['__DefinitionMetadata']>,
  internalDoNotUseMetadata: {
    rid: 'ri.gs.objectType.workspace.1055.TripVolumeBucket',
  },
} satisfies TripVolumeBucket & { internalDoNotUseMetadata: { rid: string } } as TripVolumeBucket;
