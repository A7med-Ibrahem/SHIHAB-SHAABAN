using System.Reflection;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ShihabShaaban.API.Controllers;

namespace ShihabShaaban.UnitTests;

public class Phase2AuthorizationMatrixTests
{
    private static readonly Type[] Phase2Controllers =
    [
        typeof(CoachPlansController),
        typeof(CoachSubscriptionsController),
        typeof(CoachPaymentsController),
        typeof(ClientSubscriptionController),
    ];

    [Fact]
    public void Phase2Controllers_HaveExpectedRoleAuthorizeAttributes()
    {
        var coach = new[] { typeof(CoachPlansController), typeof(CoachSubscriptionsController), typeof(CoachPaymentsController) };
        foreach (var c in coach)
        {
            var auth = c.GetCustomAttributes<AuthorizeAttribute>().ToList();
            Assert.NotEmpty(auth);
            Assert.All(auth, a => Assert.Equal("CoachOnly", a.Policy));
        }

        var clientAuth = typeof(ClientSubscriptionController).GetCustomAttributes<AuthorizeAttribute>().ToList();
        Assert.NotEmpty(clientAuth);
        Assert.All(clientAuth, a => Assert.Equal("ClientOnly", a.Policy));
    }

    [Fact]
    public void Phase2Endpoints_AreAllAuthorized_AndNoAllowAnonymous()
    {
        foreach (var c in Phase2Controllers)
        {
            var methods = c.GetMethods(BindingFlags.Instance | BindingFlags.Public | BindingFlags.DeclaredOnly)
                .Where(m => m.GetCustomAttributes().Any(a => a.GetType().Name.StartsWith("Http", StringComparison.Ordinal) && a.GetType().Name.EndsWith("Attribute", StringComparison.Ordinal)))
                .ToList();
            Assert.NotEmpty(methods);

            foreach (var m in methods)
            {
                Assert.Empty(m.GetCustomAttributes<AllowAnonymousAttribute>());
                // controller-level authorize is present; ensure no action downgrades to anonymous
                var actionAuth = m.GetCustomAttributes<AuthorizeAttribute>().ToList();
                // action-level authorize is allowed but must not weaken role
                foreach (var a in actionAuth)
                {
                    if (c == typeof(ClientSubscriptionController))
                        Assert.Equal("ClientOnly", a.Policy);
                    else
                        Assert.Equal("CoachOnly", a.Policy);
                }
            }
        }
    }

    [Fact]
    public void Phase2EndpointMatrix_IsExplicitAndComplete()
    {
        // explicit list ensures we notice added/removed endpoints
        var expected = new Dictionary<string, string[]>
        {
            [nameof(CoachPlansController)] = ["GetPlans", "CreatePlan", "UpdatePlan", "SetPlanActive"],
            [nameof(CoachSubscriptionsController)] = ["GetSummary", "GetSubscriptions", "GetClientSubscriptions", "CreateSubscription", "UpdateSubscription", "UpdateSubscriptionStatus", "RenewSubscription"],
            [nameof(CoachPaymentsController)] = ["CreatePayment", "VoidPayment", "GetPayments", "ExportPayments"],
            [nameof(ClientSubscriptionController)] = ["GetMySubscription"],
        };

        foreach (var c in Phase2Controllers)
        {
            var actual = c.GetMethods(BindingFlags.Instance | BindingFlags.Public | BindingFlags.DeclaredOnly)
                .Where(m => m.GetCustomAttributes().Any(a => a.GetType().Name.StartsWith("Http", StringComparison.Ordinal) && a.GetType().Name.EndsWith("Attribute", StringComparison.Ordinal)))
                .Select(m => m.Name)
                .OrderBy(x => x)
                .ToArray();
            var exp = expected[c.Name].OrderBy(x => x).ToArray();
            Assert.Equal(exp, actual);
        }
    }

    [Fact]
    public void NoAnonymousControllerEndpoint_ExposesSubscriptionOrPaymentData()
    {
        // scan all API controllers for any [AllowAnonymous] or missing [Authorize] action that returns/mentions subscription/payment/plan routes
        var asm = typeof(CoachPlansController).Assembly;
        var controllers = asm.GetTypes().Where(t => typeof(ControllerBase).IsAssignableFrom(t) && !t.IsAbstract).ToList();
        Assert.NotEmpty(controllers);

        foreach (var c in controllers)
        {
            var controllerAuth = c.GetCustomAttributes<AuthorizeAttribute>().Any();
            var controllerAnon = c.GetCustomAttributes<AllowAnonymousAttribute>().Any();
            var methods = c.GetMethods(BindingFlags.Instance | BindingFlags.Public | BindingFlags.DeclaredOnly)
                .Where(m => m.GetCustomAttributes().Any(a => a.GetType().Name.StartsWith("Http", StringComparison.Ordinal) && a.GetType().Name.EndsWith("Attribute", StringComparison.Ordinal)));

            foreach (var m in methods)
            {
                var hasAnon = controllerAnon || m.GetCustomAttributes<AllowAnonymousAttribute>().Any();
                var hasAuth = controllerAuth || m.GetCustomAttributes<AuthorizeAttribute>().Any();
                // Collect route templates
                var routes = m.GetCustomAttributes().Select(a => a.GetType().GetProperty("Template")?.GetValue(a) as string).Where(s => !string.IsNullOrWhiteSpace(s)).ToList();
                var routeText = string.Join(" ", routes).ToLowerInvariant();
                var nameText = (c.Name + " " + m.Name).ToLowerInvariant();
                var touchesPhase2 = routeText.Contains("subscription") || routeText.Contains("payment") || routeText.Contains("plan") || nameText.Contains("subscription") || nameText.Contains("payment") || nameText.Contains("plan");

                if (touchesPhase2)
                {
                    // any phase2-related endpoint must be authorized and not anonymous
                    Assert.False(hasAnon, $"{c.Name}.{m.Name} is anonymous but touches subscriptions/payments/plans");
                    Assert.True(hasAuth, $"{c.Name}.{m.Name} lacks [Authorize] but touches subscriptions/payments/plans");
                }
            }
        }
    }

    [Fact]
    public void ClientSubscriptionDto_DoesNotExposeCoachOnlyFields()
    {
        // DTO-level safety net: client DTO types must not contain coach notes / voided / catalog fields
        var clientSubProps = typeof(ShihabShaaban.Application.DTOs.Subscriptions.ClientSubscriptionDto).GetProperties().Select(p => p.Name).ToArray();
        Assert.DoesNotContain("Notes", clientSubProps);
        Assert.DoesNotContain("ClientEmail", clientSubProps);
        Assert.DoesNotContain("ClientFullName", clientSubProps);

        var clientPaymentProps = typeof(ShihabShaaban.Application.DTOs.Subscriptions.ClientPaymentDto).GetProperties().Select(p => p.Name).ToArray();
        Assert.DoesNotContain("Notes", clientPaymentProps);
        Assert.DoesNotContain("IsVoided", clientPaymentProps);
        Assert.DoesNotContain("VoidReason", clientPaymentProps);
        Assert.DoesNotContain("ClientUserId", clientPaymentProps);
    }
}
