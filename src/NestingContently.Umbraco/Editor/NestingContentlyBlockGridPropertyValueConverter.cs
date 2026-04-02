using Umbraco.Cms.Core.DeliveryApi;
using Umbraco.Cms.Core.Logging;
using Umbraco.Cms.Core.Models.Blocks;
using Umbraco.Cms.Core.Models.PublishedContent;
using Umbraco.Cms.Core.PropertyEditors;
using Umbraco.Cms.Core.PropertyEditors.ValueConverters;
using Umbraco.Cms.Core.Serialization;
using Umbraco.Extensions;

namespace NestingContently.Umbraco.Editor;

public class NestingContentlyBlockGridPropertyValueConverter : BlockGridPropertyValueConverter
{
    private readonly IPublishedValueFallback _publishedValueFallback;

    public NestingContentlyBlockGridPropertyValueConverter(
        IProfilingLogger proflog,
        BlockEditorConverter blockConverter,
        IJsonSerializer jsonSerializer,
        IApiElementBuilder apiElementBuilder,
        BlockGridPropertyValueConstructorCache constructorCache,
        IVariationContextAccessor variationContextAccessor,
        BlockEditorVarianceHandler blockEditorVarianceHandler,
        IPublishedValueFallback publishedValueFallback)
        : base(proflog, blockConverter, jsonSerializer, apiElementBuilder, constructorCache, variationContextAccessor, blockEditorVarianceHandler)
    {
        _publishedValueFallback = publishedValueFallback;
    }

    public override object? ConvertIntermediateToObject(
        IPublishedElement owner,
        IPublishedPropertyType propertyType,
        PropertyCacheLevel referenceCacheLevel,
        object? inter,
        bool preview)
    {
        var model = (BlockGridModel?)base.ConvertIntermediateToObject(owner, propertyType, referenceCacheLevel, inter, preview);

        if (model is null)
        {
            return null;
        }

        var blockGridItems = model.Where(i => i.Settings?.IsVisible(_publishedValueFallback) ?? i.Content.IsVisible(_publishedValueFallback)).ToList();

        RemoveHiddenAreas(blockGridItems, _publishedValueFallback);

        return new BlockGridModel(blockGridItems, model.GridColumns);

        static void RemoveHiddenAreas(IEnumerable<BlockGridItem> blockGridItems, IPublishedValueFallback publishedValueFallback)
        {
            foreach (BlockGridItem? blockGridItem in blockGridItems)
            {
                List<BlockGridArea> collectedAreas = new();
                foreach (BlockGridArea area in blockGridItem.Areas)
                {
                    IEnumerable<BlockGridItem> collectedItems = area.Where(x => x.Settings?.IsVisible(publishedValueFallback) ?? x.Content.IsVisible(publishedValueFallback));

                    if (collectedItems.Any())
                    {
                        RemoveHiddenAreas(collectedItems, publishedValueFallback);
                        collectedAreas.Add(new(collectedItems.ToList(), area.Alias, area.RowSpan, area.ColumnSpan));
                    }
                }

                blockGridItem.Areas = collectedAreas;
            }
        }
    }
}
