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

export namespace PaymentMetric {
  export type PropertyKeys =
    | 'avgFareAmount'
    | 'avgTipRatio'
    | 'avgTotalAmount'
    | 'paymentMetricId'
    | 'paymentType'
    | 'paymentTypeLabel'
    | 'serviceType'
    | 'serviceTypeLabel'
    | 'totalRevenue'
    | 'totalTipAmount'
    | 'tripCount';

  export type Links = {};

  export interface Props {
    /**
     *   display name: 'Average Fare Amount'
     */
    readonly avgFareAmount: $PropType['double'] | undefined;
    /**
     *   display name: 'Average Tip Ratio'
     */
    readonly avgTipRatio: $PropType['double'] | undefined;
    /**
     *   display name: 'Average Total Amount'
     */
    readonly avgTotalAmount: $PropType['double'] | undefined;
    /**
     *   display name: 'Payment Metric ID'
     */
    readonly paymentMetricId: $PropType['string'];
    /**
     *   display name: 'Payment Type'
     */
    readonly paymentType: $PropType['string'] | undefined;
    /**
     *   display name: 'Payment Type Label'
     */
    readonly paymentTypeLabel: $PropType['string'] | undefined;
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
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<PaymentMetric, PaymentMetric.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof PaymentMetric.Props = keyof PaymentMetric.Props,
  > = $Osdk.Instance<PaymentMetric, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof PaymentMetric.Props = keyof PaymentMetric.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface PaymentMetric extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'PaymentMetric';
  primaryKeyApiName: 'paymentMetricId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: PaymentMetric.ObjectSet;
    props: PaymentMetric.Props;
    linksType: PaymentMetric.Links;
    strictProps: PaymentMetric.StrictProps;
    apiName: 'PaymentMetric';
    description: undefined;
    displayName: 'Payment Metric';
    icon: {
      color: '#000000';
      name: 'cube';
      type: 'blueprint';
    };
    implements: [];
    interfaceMap: {};
    inverseInterfaceMap: {};
    links: {};
    pluralDisplayName: 'Payment Metrics';
    primaryKeyApiName: 'paymentMetricId';
    primaryKeyType: 'string';
    properties: {
      /**
       *   display name: 'Average Fare Amount'
       */
      avgFareAmount: $PropertyDef<'double', 'nullable', 'single'>;
      /**
       *   display name: 'Average Tip Ratio'
       */
      avgTipRatio: $PropertyDef<'double', 'nullable', 'single'>;
      /**
       *   display name: 'Average Total Amount'
       */
      avgTotalAmount: $PropertyDef<'double', 'nullable', 'single'>;
      /**
       *   display name: 'Payment Metric ID'
       */
      paymentMetricId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   display name: 'Payment Type'
       */
      paymentType: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   display name: 'Payment Type Label'
       */
      paymentTypeLabel: $PropertyDef<'string', 'non-nullable', 'single'>;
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
    };
    rid: 'ri.gs.objectType.workspace.1055.PaymentMetric';
    status: 'ACTIVE';
    titleProperty: 'paymentTypeLabel';
    type: 'object';
    typeKind: undefined;
    visibility: 'NORMAL';
  };
}

export const PaymentMetric = {
  type: 'object',
  apiName: 'PaymentMetric',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'paymentMetricId',
  primaryKeyType: 'string',
  __DefinitionMetadata: {
    type: 'object',
    apiName: 'PaymentMetric',
    primaryKeyApiName: 'paymentMetricId',
    primaryKeyType: 'string',
    links: {},
    properties: {
      avgFareAmount: { displayName: 'Average Fare Amount', multiplicity: false, type: 'double', nullable: true },
      avgTipRatio: { displayName: 'Average Tip Ratio', multiplicity: false, type: 'double', nullable: true },
      avgTotalAmount: { displayName: 'Average Total Amount', multiplicity: false, type: 'double', nullable: true },
      paymentMetricId: { displayName: 'Payment Metric ID', multiplicity: false, type: 'string', nullable: false },
      paymentType: { displayName: 'Payment Type', multiplicity: false, type: 'string', nullable: false },
      paymentTypeLabel: { displayName: 'Payment Type Label', multiplicity: false, type: 'string', nullable: false },
      serviceType: { displayName: 'Service Type', multiplicity: false, type: 'string', nullable: false },
      serviceTypeLabel: { displayName: 'Service Type Label', multiplicity: false, type: 'string', nullable: false },
      totalRevenue: { displayName: 'Total Revenue', multiplicity: false, type: 'double', nullable: true },
      totalTipAmount: { displayName: 'Total Tip Amount', multiplicity: false, type: 'double', nullable: true },
      tripCount: { displayName: 'Trip Count', multiplicity: false, type: 'long', nullable: false },
    },
    implements: [],
    interfaceMap: {},
    inverseInterfaceMap: {},
    icon: { color: '#000000', name: 'cube', type: 'blueprint' },
    titleProperty: 'paymentTypeLabel',
    displayName: 'Payment Metric',
    pluralDisplayName: 'Payment Metrics',
    status: 'ACTIVE',
    rid: 'ri.gs.objectType.workspace.1055.PaymentMetric',
    visibility: 'NORMAL',
  } as unknown as NonNullable<PaymentMetric['__DefinitionMetadata']>,
  internalDoNotUseMetadata: {
    rid: 'ri.gs.objectType.workspace.1055.PaymentMetric',
  },
} satisfies PaymentMetric & { internalDoNotUseMetadata: { rid: string } } as PaymentMetric;
