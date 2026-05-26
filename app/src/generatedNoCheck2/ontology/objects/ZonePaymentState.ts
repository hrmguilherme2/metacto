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

export namespace ZonePaymentState {
  export type PropertyKeys =
    | 'avgTipRatio'
    | 'paymentState'
    | 'paymentType'
    | 'paymentTypeLabel'
    | 'pickupBorough'
    | 'pickupLocationId'
    | 'pickupServiceZone'
    | 'pickupZoneName'
    | 'serviceType'
    | 'serviceTypeLabel'
    | 'totalRevenue'
    | 'totalTipAmount'
    | 'tripCount'
    | 'zonePaymentStateId';

  export interface Links {
    readonly zonePaymentStateTaxiZone: TaxiZone.ObjectSet;
  }

  export interface Props {
    /**
     *   display name: 'Average Tip Ratio'
     */
    readonly avgTipRatio: $PropType['double'] | undefined;
    /**
     *   display name: 'Payment State'
     */
    readonly paymentState: $PropType['string'] | undefined;
    /**
     *   display name: 'Payment Type'
     */
    readonly paymentType: $PropType['string'] | undefined;
    /**
     *   display name: 'Payment Type Label'
     */
    readonly paymentTypeLabel: $PropType['string'] | undefined;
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
     *   display name: 'Total Revenue'
     */
    readonly totalRevenue: $PropType['double'] | undefined;
    /**
     *   display name: 'Total Tip Amount'
     */
    readonly totalTipAmount: $PropType['double'] | undefined;
    /**
     *   display name: 'Trip Count'
     */
    readonly tripCount: $PropType['long'] | undefined;
    /**
     *   display name: 'Zone Payment State ID'
     */
    readonly zonePaymentStateId: $PropType['string'];
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<ZonePaymentState, ZonePaymentState.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof ZonePaymentState.Props = keyof ZonePaymentState.Props,
  > = $Osdk.Instance<ZonePaymentState, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof ZonePaymentState.Props = keyof ZonePaymentState.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface ZonePaymentState extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'ZonePaymentState';
  primaryKeyApiName: 'zonePaymentStateId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: ZonePaymentState.ObjectSet;
    props: ZonePaymentState.Props;
    linksType: ZonePaymentState.Links;
    strictProps: ZonePaymentState.StrictProps;
    apiName: 'ZonePaymentState';
    description: undefined;
    displayName: 'Zone Payment State';
    icon: {
      color: '#000000';
      name: 'cube';
      type: 'blueprint';
    };
    implements: [];
    interfaceMap: {};
    inverseInterfaceMap: {};
    links: {
      zonePaymentStateTaxiZone: $ObjectMetadata.Link<TaxiZone, true>;
    };
    pluralDisplayName: 'Zone Payment States';
    primaryKeyApiName: 'zonePaymentStateId';
    primaryKeyType: 'string';
    properties: {
      /**
       *   display name: 'Average Tip Ratio'
       */
      avgTipRatio: $PropertyDef<'double', 'nullable', 'single'>;
      /**
       *   display name: 'Payment State'
       */
      paymentState: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   display name: 'Payment Type'
       */
      paymentType: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   display name: 'Payment Type Label'
       */
      paymentTypeLabel: $PropertyDef<'string', 'non-nullable', 'single'>;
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
       *   display name: 'Total Revenue'
       */
      totalRevenue: $PropertyDef<'double', 'nullable', 'single'>;
      /**
       *   display name: 'Total Tip Amount'
       */
      totalTipAmount: $PropertyDef<'double', 'nullable', 'single'>;
      /**
       *   display name: 'Trip Count'
       */
      tripCount: $PropertyDef<'long', 'non-nullable', 'single'>;
      /**
       *   display name: 'Zone Payment State ID'
       */
      zonePaymentStateId: $PropertyDef<'string', 'non-nullable', 'single'>;
    };
    rid: 'ri.gs.objectType.workspace.1055.ZonePaymentState';
    status: 'ACTIVE';
    titleProperty: 'pickupZoneName';
    type: 'object';
    typeKind: undefined;
    visibility: 'NORMAL';
  };
}

export const ZonePaymentState = {
  type: 'object',
  apiName: 'ZonePaymentState',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'zonePaymentStateId',
  primaryKeyType: 'string',
  __DefinitionMetadata: {
    type: 'object',
    apiName: 'ZonePaymentState',
    primaryKeyApiName: 'zonePaymentStateId',
    primaryKeyType: 'string',
    links: {
      zonePaymentStateTaxiZone: {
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
      avgTipRatio: { displayName: 'Average Tip Ratio', multiplicity: false, type: 'double', nullable: true },
      paymentState: { displayName: 'Payment State', multiplicity: false, type: 'string', nullable: false },
      paymentType: { displayName: 'Payment Type', multiplicity: false, type: 'string', nullable: false },
      paymentTypeLabel: { displayName: 'Payment Type Label', multiplicity: false, type: 'string', nullable: false },
      pickupBorough: { displayName: 'Pickup Borough', multiplicity: false, type: 'string', nullable: true },
      pickupLocationId: { displayName: 'Pickup Location ID', multiplicity: false, type: 'integer', nullable: false },
      pickupServiceZone: { displayName: 'Pickup Service Zone', multiplicity: false, type: 'string', nullable: true },
      pickupZoneName: { displayName: 'Pickup Zone Name', multiplicity: false, type: 'string', nullable: true },
      serviceType: { displayName: 'Service Type', multiplicity: false, type: 'string', nullable: false },
      serviceTypeLabel: { displayName: 'Service Type Label', multiplicity: false, type: 'string', nullable: false },
      totalRevenue: { displayName: 'Total Revenue', multiplicity: false, type: 'double', nullable: true },
      totalTipAmount: { displayName: 'Total Tip Amount', multiplicity: false, type: 'double', nullable: true },
      tripCount: { displayName: 'Trip Count', multiplicity: false, type: 'long', nullable: false },
      zonePaymentStateId: {
        displayName: 'Zone Payment State ID',
        multiplicity: false,
        type: 'string',
        nullable: false,
      },
    },
    implements: [],
    interfaceMap: {},
    inverseInterfaceMap: {},
    icon: { color: '#000000', name: 'cube', type: 'blueprint' },
    titleProperty: 'pickupZoneName',
    displayName: 'Zone Payment State',
    pluralDisplayName: 'Zone Payment States',
    status: 'ACTIVE',
    rid: 'ri.gs.objectType.workspace.1055.ZonePaymentState',
    visibility: 'NORMAL',
  } as unknown as NonNullable<ZonePaymentState['__DefinitionMetadata']>,
  internalDoNotUseMetadata: {
    rid: 'ri.gs.objectType.workspace.1055.ZonePaymentState',
  },
} satisfies ZonePaymentState & { internalDoNotUseMetadata: { rid: string } } as ZonePaymentState;
