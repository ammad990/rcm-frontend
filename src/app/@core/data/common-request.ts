export abstract class CommonRequest {
  abstract mainTaskAdmin(): Promise<any>;
  abstract payerTypes(): void;
  abstract getWorkflowsNames(): void;
}

