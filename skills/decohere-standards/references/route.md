# Add a controller route

Use the selected module and code rules, especially HTTP and external side effects in `modules.md`. Trace a neighbouring endpoint in the same aggregate through registration, request, provider and client.

1. Name the caller's operation. Choose a resource verb or a domain action. Add the request, response DTO and public method to the owning contract. Specify actor, validation, missing records, conflicts and the result of repeat submissions.
2. Drive the public operation with a focused spec. Implement policy and invariants in the domain. Let the provider load the aggregate, invoke it, persist the change and map the answer. Keep the controller thin.
3. Follow the project's binding conventions for path, query, body and authenticated actor. Declare `@Authorize(...)` or an intentional `@AllowAnonymous()`. Derive identity from the authenticated request. Use the host's error mapping.
4. Register the controller and provider token in the owning module. Update the HTTP client and any other implementations of the contract. Check that a new route cannot shadow a literal path. Keep reads free of migrations.
5. Exercise success, denied access and meaningful failure paths through the real in-memory HTTP stack. Check a subsequent read. For related writes, test rollback and concurrent edits. For an external action, test a lost response after acceptance before allowing a retry. Use the provider's shared contract cases for parity.

If the feature reaches the UI, continue through the module store and open the appropriate UI guide at that step.
