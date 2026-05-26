import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@gsoftware/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace setZonePriority {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    priority: {
      description: undefined;
      multiplicity: false;
      nullable: false;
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
    readonly priority: ActionParam.PrimitiveType<'string'>;

    readonly reason: ActionParam.PrimitiveType<'string'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    applyAction<OP extends ApplyActionOptions>(
      args: setZonePriority.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<setZonePriority.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * @param {ActionParam.PrimitiveType<"string">} priority
 * @param {ActionParam.PrimitiveType<"string">} reason
 */
export interface setZonePriority extends ActionDefinition<setZonePriority.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'setZonePriority';
    displayName: 'Set Zone Priority';
    modifiedEntities: {
      ZoneHourState: {
        created: false;
        modified: true;
      };
    };
    parameters: setZonePriority.ParamsDefinition;
    rid: 'ri.gs.action.workspace.1055.setZonePriority';
    status: 'EXPERIMENTAL';
    type: 'action';
    unsanitizedApiName: 'setZonePriority';

    signatures: setZonePriority.Signatures;
  };
  apiName: 'setZonePriority';
  type: 'action';
  unsanitizedApiName: 'setZonePriority';
  osdkMetadata: typeof $osdkMetadata;
}

export const setZonePriority: setZonePriority = {
  apiName: 'setZonePriority',
  type: 'action',
  unsanitizedApiName: 'setZonePriority',
  osdkMetadata: $osdkMetadata,
};
