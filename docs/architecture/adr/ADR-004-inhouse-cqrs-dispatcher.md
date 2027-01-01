# ADR-004: Lightweight In-House CQRS Dispatcher

- **Status:** Accepted
- **Date:** 2026-12-29
- **Context:** We need CQRS separation (`ICommand`, `IQuery`, validation, logging, transaction boundaries) without introducing paid mediator licensing dependencies.
- **Decision:** Implement a lightweight, reflection/DI-backed `ICommandDispatcher` and `IQueryDispatcher` in `JioGhar.Application.Abstractions` and `JioGhar.Infrastructure.Shared` with `FluentValidation` and `UnitOfWork` transaction behaviors.
- **Consequences:** Zero third-party mediator licensing risk, full control over transaction and logging pipelines, and trivial testability.
