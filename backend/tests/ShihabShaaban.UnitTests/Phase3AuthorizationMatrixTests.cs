using System.Reflection;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ShihabShaaban.API.Controllers;

namespace ShihabShaaban.UnitTests;

public class Phase3AuthorizationMatrixTests
{
    private static readonly Type[] CoachControllers =
    [
        typeof(CoachExercisesController),
        typeof(CoachWorkoutTemplatesController),
        typeof(CoachWorkoutPlansController),
        typeof(CoachWorkoutsController),
    ];

    private static readonly Type[] ClientControllers =
    [
        typeof(ClientWorkoutController),
    ];

    private static readonly Type[] Phase3Controllers = [.. CoachControllers, .. ClientControllers];

    private static IEnumerable<MethodInfo> HttpMethods(Type c)
        => c.GetMethods(BindingFlags.Instance | BindingFlags.Public | BindingFlags.DeclaredOnly)
            .Where(m => m.GetCustomAttributes().Any(a => a.GetType().Name.StartsWith("Http", StringComparison.Ordinal) && a.GetType().Name.EndsWith("Attribute", StringComparison.Ordinal)));

    [Fact]
    public void Phase3Controllers_HaveExpectedRoleAuthorizeAttributes()
    {
        foreach (var c in CoachControllers)
        {
            var auth = c.GetCustomAttributes<AuthorizeAttribute>().ToList();
            Assert.NotEmpty(auth);
            Assert.All(auth, a => Assert.Equal("CoachOnly", a.Policy));
        }
        foreach (var c in ClientControllers)
        {
            var auth = c.GetCustomAttributes<AuthorizeAttribute>().ToList();
            Assert.NotEmpty(auth);
            Assert.All(auth, a => Assert.Equal("ClientOnly", a.Policy));
        }
    }

    [Fact]
    public void Phase3Endpoints_AreAllAuthorized_AndNoAllowAnonymous()
    {
        foreach (var c in Phase3Controllers)
        {
            var methods = HttpMethods(c).ToList();
            Assert.NotEmpty(methods);
            foreach (var m in methods)
            {
                Assert.Empty(m.GetCustomAttributes<AllowAnonymousAttribute>());
                foreach (var a in m.GetCustomAttributes<AuthorizeAttribute>())
                {
                    Assert.Equal(c == typeof(ClientWorkoutController) ? "ClientOnly" : "CoachOnly", a.Policy);
                }
            }
        }
    }

    [Fact]
    public void Phase3EndpointMatrix_IsExplicitAndComplete()
    {
        var expected = new Dictionary<string, string[]>
        {
            [nameof(CoachExercisesController)] = ["Get", "Create", "Update", "SetActive", "Bulk"],
            [nameof(CoachWorkoutTemplatesController)] = ["Get", "GetById", "Create", "Update", "SetActive", "Duplicate"],
            [nameof(CoachWorkoutPlansController)] = ["GetClientPlans", "Assign", "GetById", "Update", "UpdateStatus", "CopyTo", "GetClientSessions", "GetClientProgress"],
            [nameof(CoachWorkoutsController)] = ["GetSummary"],
            [nameof(ClientWorkoutController)] = ["GetPlan", "GetToday", "StartSession", "UpsertSets", "Complete", "DeleteSet", "GetHistory", "GetProgress"],
        };

        foreach (var c in Phase3Controllers)
        {
            var actual = HttpMethods(c).Select(m => m.Name).OrderBy(x => x).ToArray();
            var exp = expected[c.Name].OrderBy(x => x).ToArray();
            Assert.Equal(exp, actual);
        }
    }

    [Fact]
    public void NoAnonymousControllerEndpoint_ExposesPhase3WorkoutData()
    {
        var asm = typeof(CoachExercisesController).Assembly;
        var controllers = asm.GetTypes().Where(t => typeof(ControllerBase).IsAssignableFrom(t) && !t.IsAbstract).ToList();
        Assert.NotEmpty(controllers);

        foreach (var c in controllers)
        {
            var controllerAuth = c.GetCustomAttributes<AuthorizeAttribute>().Any();
            var controllerAnon = c.GetCustomAttributes<AllowAnonymousAttribute>().Any();
            foreach (var m in HttpMethods(c))
            {
                var hasAnon = controllerAnon || m.GetCustomAttributes<AllowAnonymousAttribute>().Any();
                var hasAuth = controllerAuth || m.GetCustomAttributes<AuthorizeAttribute>().Any();
                var routes = m.GetCustomAttributes().Select(a => a.GetType().GetProperty("Template")?.GetValue(a) as string).Where(s => !string.IsNullOrWhiteSpace(s)).ToList();
                var routeText = string.Join(" ", routes).ToLowerInvariant();
                var nameText = (c.Name + " " + m.Name).ToLowerInvariant();
                var touchesPhase3 = routeText.Contains("workout") || routeText.Contains("exercise") || routeText.Contains("template")
                    || nameText.Contains("workout") || nameText.Contains("exercise") || nameText.Contains("template");

                if (touchesPhase3)
                {
                    Assert.False(hasAnon, $"{c.Name}.{m.Name} is anonymous but touches Phase 3 workout data");
                    Assert.True(hasAuth, $"{c.Name}.{m.Name} lacks [Authorize] but touches Phase 3 workout data");
                }
            }
        }
    }
}
