using System.Text.Json;
using System.Text.RegularExpressions;
using JioGhar.Modules.Configuration.Domain;

namespace JioGhar.Api.Controllers;

// Reject malformed metadata on the server, including direct API clients bypassing the UI.
internal static class AttributeMetadataValidation
{
    public static string? Validate(CreatePropertyAttributeRequest r)
    {
        if (string.IsNullOrWhiteSpace(r.AttributeKey) || !Regex.IsMatch(r.AttributeKey.Trim(), "^[a-z][a-z0-9_]{1,79}$") ||
            string.IsNullOrWhiteSpace(r.Category) || r.Category.Length > 64 || r.Unit?.Length > 32 || !Enum.IsDefined(r.DataType))
            return "Invalid key, category, unit or data type.";
        if (!ValidArray(r.ApplicableIntentsJson, ["Buy", "Rent", "Sell", "Let"]) ||
            !ValidArray(r.ApplicablePropertyTypesJson, ["ResidentialApartment", "IndependentHouse", "CommercialOfficeShop"]) ||
            !ValidArray(r.ApplicableZonesJson, null)) return "Invalid applicability metadata.";
        var numeric = r.DataType is AttributeDataType.Integer or AttributeDataType.Decimal or AttributeDataType.MoneyPaise or AttributeDataType.Range;
        if ((!numeric && (r.MinNumericValue.HasValue || r.MaxNumericValue.HasValue)) || r.MinNumericValue > r.MaxNumericValue)
            return "Invalid numeric bounds.";
        if (r.DataType is AttributeDataType.Integer or AttributeDataType.MoneyPaise &&
            new[] { r.MinNumericValue, r.MaxNumericValue }.Any(v => v.HasValue && (decimal.Truncate(v.Value) != v.Value || v.Value > 9007199254740991m || v.Value < (r.DataType == AttributeDataType.MoneyPaise ? 0 : -9007199254740991m))))
            return "Integer or money bounds must be exact and within supported range.";
        if (PropertyAttributePolicy.IsProhibitedKeyOrLabel(r.Category, r.Unit ?? "")) return "Prohibited property attribute.";
        return ValidateFields(r.AttributeKey, r.DataType, r.DisplayName, r.Description, r.HelpText, r.AllowedOptionsJson,
            r.ConditionalRuleJson, r.IsSearchable, r.IsFacetable, r.IsPublic, r.DisplayOrder, r.IsMatchEligible, r.MatchWeight);
    }

    public static string? ValidateUpdate(PropertyAttributeDefinition d, UpdatePropertyAttributeDraftRequest r) =>
        ValidateFields(d.AttributeKey, d.DataType, r.DisplayName, r.Description, r.HelpText, r.AllowedOptionsJson,
            r.ConditionalRuleJson, r.IsSearchable, r.IsFacetable, r.IsPublic, r.DisplayOrder, r.IsMatchEligible, r.MatchWeight);

    public static string? ValidateExisting(PropertyAttributeDefinition d) => Validate(new(
        d.AttributeKey, d.DisplayName, d.Description, d.HelpText, d.Category, d.DataType, d.Unit, d.ApplicableIntentsJson,
        d.ApplicablePropertyTypesJson, d.ApplicableZonesJson, d.AllowedOptionsJson, d.ConditionalRuleJson, d.IsMandatory,
        d.IsSearchable, d.IsFacetable, d.IsPublic, d.DisplayOrder, d.IsMatchEligible, d.MatchWeight,
        d.MinNumericValue, d.MaxNumericValue, d.RequiresVerifiedEvidence));

    private static bool ValidArray(string? json, string[]? allowed)
    {
        if (string.IsNullOrWhiteSpace(json) || json.Length > 8000) return false;
        try
        {
            using var doc = JsonDocument.Parse(json);
            if (doc.RootElement.ValueKind != JsonValueKind.Array) return false;
            var a = doc.RootElement.EnumerateArray().ToArray();
            if (a.Length is < 1 or > 100 || a.Any(x => x.ValueKind != JsonValueKind.String)) return false;
            var values = a.Select(x => x.GetString()!).ToArray();
            return values.Distinct(StringComparer.OrdinalIgnoreCase).Count() == values.Length &&
                values.All(x => !string.IsNullOrWhiteSpace(x) && x.Length <= 80 && (allowed is null ? Regex.IsMatch(x, "^[A-Za-z0-9_*-]+$") : allowed.Contains(x))) &&
                (!values.Contains("*") || values.Length == 1);
        }
        catch (JsonException) { return false; }
    }

    private static string? ValidateFields(string key, AttributeDataType type, string name, string? description, string? help,
        string? options, string? conditional, bool searchable, bool facetable, bool isPublic, int order, bool match, int weight)
    {
        if (string.IsNullOrWhiteSpace(name) || name.Length > 120 || description?.Length > 500 || help?.Length > 300)
            return "Invalid display name, description or guidance length.";
        if (PropertyAttributePolicy.IsProhibitedKeyOrLabel(key, string.Join(' ', name, description, help, options)))
            return "Prohibited or discriminatory property attribute.";
        if (order is < 0 or > 10000 || weight is < 0 or > 100 || (!match && weight != 0) ||
            (facetable && !searchable) || (match && !searchable) || (!isPublic && (searchable || facetable || match)))
            return "Invalid search, facet or match settings.";
        if (!string.IsNullOrWhiteSpace(conditional)) return "Conditional rules require an approved typed policy schema.";
        if (string.IsNullOrWhiteSpace(options) || options.Length > 8000) return "Invalid options metadata.";
        try
        {
            using var doc = JsonDocument.Parse(options);
            if (doc.RootElement.ValueKind != JsonValueKind.Array) return "Options must be an array.";
            var rows = doc.RootElement.EnumerateArray().ToArray();
            if (type is not (AttributeDataType.SingleEnum or AttributeDataType.MultiEnum)) return rows.Length == 0 ? null : "Only enum definitions support options.";
            if (rows.Length is < 1 or > 50) return "Enum definitions require 1–50 options.";
            var codes = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
            foreach (var row in rows)
            {
                if (row.ValueKind != JsonValueKind.Object || row.EnumerateObject().Count() != 2 ||
                    !row.TryGetProperty("code", out var code) || code.ValueKind != JsonValueKind.String ||
                    !row.TryGetProperty("label", out var label) || label.ValueKind != JsonValueKind.String ||
                    !Regex.IsMatch(code.GetString()!, "^[A-Za-z0-9_-]{1,60}$") || !codes.Add(code.GetString()!) ||
                    string.IsNullOrWhiteSpace(label.GetString()) || label.GetString()!.Length > 100 || PropertyAttributePolicy.IsProhibitedKeyOrLabel(code.GetString()!, label.GetString()!))
                    return "Options require unique neutral codes and labels.";
            }
            return null;
        }
        catch (JsonException) { return "Options must be valid JSON."; }
    }
}
