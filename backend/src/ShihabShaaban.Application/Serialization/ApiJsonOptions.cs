using System.Text.Json;
using System.Text.Json.Serialization;

namespace ShihabShaaban.Application.Serialization;

/// <summary>
/// Shared JSON binding rules for controller and minimal-API serializers.
/// Enums are read and written as their exact string names. An empty string for an
/// optional nullable value (enum, number, date, GUID, etc.) is treated as null,
/// without changing validation ranges or required-string behaviour.
/// </summary>
public static class ApiJsonOptions
{
    public static JsonSerializerOptions Configure(JsonSerializerOptions options)
    {
        // Match the API's camelCase wire format in both MVC and minimal-API serializers.
        options.PropertyNamingPolicy = JsonNamingPolicy.CamelCase;
        options.PropertyNameCaseInsensitive = true;

        // The empty-string converter goes first so it can intercept "" for nullable enums
        // before JsonStringEnumConverter sees the same nullable type.
        options.Converters.Add(new EmptyStringToNullConverterFactory());
        options.Converters.Add(new JsonStringEnumConverter(allowIntegerValues: false));
        return options;
    }
}

public sealed class EmptyStringToNullConverterFactory : JsonConverterFactory
{
    private static readonly HashSet<Type> SupportedValueTypes =
    [
        typeof(bool),
        typeof(byte),
        typeof(sbyte),
        typeof(short),
        typeof(ushort),
        typeof(int),
        typeof(uint),
        typeof(long),
        typeof(ulong),
        typeof(float),
        typeof(double),
        typeof(decimal),
        typeof(Guid),
        typeof(DateTime),
        typeof(DateTimeOffset),
        typeof(DateOnly),
        typeof(TimeOnly),
        typeof(TimeSpan),
    ];

    public override bool CanConvert(Type typeToConvert)
    {
        var underlying = Nullable.GetUnderlyingType(typeToConvert);
        return underlying is not null &&
               (underlying.IsEnum || SupportedValueTypes.Contains(underlying));
    }

    public override JsonConverter CreateConverter(Type typeToConvert, JsonSerializerOptions options)
    {
        var underlyingType = Nullable.GetUnderlyingType(typeToConvert)!;
        var converterType = typeof(EmptyStringToNullConverter<>).MakeGenericType(underlyingType);
        return (JsonConverter)Activator.CreateInstance(converterType, options)!;
    }
}

public sealed class EmptyStringToNullConverter<T> : JsonConverter<T?> where T : struct
{
    private readonly JsonConverter<T> _inner;

    public EmptyStringToNullConverter(JsonSerializerOptions options)
    {
        _inner = (JsonConverter<T>)options.GetConverter(typeof(T));
    }

    public override T? Read(ref Utf8JsonReader reader, Type typeToConvert, JsonSerializerOptions options)
    {
        if (reader.TokenType == JsonTokenType.String && string.IsNullOrWhiteSpace(reader.GetString()))
        {
            return null;
        }

        return _inner.Read(ref reader, typeof(T), options);
    }

    public override void Write(Utf8JsonWriter writer, T? value, JsonSerializerOptions options)
    {
        if (value is null)
        {
            writer.WriteNullValue();
            return;
        }

        _inner.Write(writer, value.Value, options);
    }
}
