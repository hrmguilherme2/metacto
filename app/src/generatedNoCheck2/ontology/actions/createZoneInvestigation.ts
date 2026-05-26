import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@gsoftware/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace createZoneInvestigation {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    assignee: {
      description: undefined;
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    reason: {
      description: undefined;
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
  };

  export interface Params {
    readonly assignee?: ActionParam.PrimitiveType<'string'> | null;

    readonly reason: ActionParam.PrimitiveType<'string'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    applyAction<OP extends ApplyActionOptions>(
      args: createZoneInvestigation.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<createZoneInvestigation.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * @param {ActionParam.PrimitiveType<"string">} [assignee]
 * @param {ActionParam.PrimitiveType<"string">} reason
 */
export interface createZoneInvestigation extends ActionDefinition<createZoneInvestigation.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'createZoneInvestigation';
    displayName: 'Create Zone Investigation';
    modifiedEntities: {
      ZoneHourState: {
        created: false;
        modified: true;
      };
    };
    parameters: createZoneInvestigation.ParamsDefinition;
    rid: 'ri.gs.action.workspace.1055.createZoneInvestigation';
    status: 'EXPERIMENTAL';
    type: 'action';
    unsanitizedApiName: 'createZoneInvestigation';

    signatures: createZoneInvestigation.Signatures;
  };
  apiName: 'createZoneInvestigation';
  type: 'action';
  unsanitizedApiName: 'createZoneInvestigation';
  osdkMetadata: typeof $osdkMetadata;
}

export const createZoneInvestigation: createZoneInvestigation = {
  apiName: 'createZoneInvestigation',
  type: 'action',
  unsanitizedApiName: 'createZoneInvestigation',
  osdkMetadata: $osdkMetadata,
};
