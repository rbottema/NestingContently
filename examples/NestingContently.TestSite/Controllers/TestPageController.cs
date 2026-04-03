using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.ViewEngines;
using Umbraco.Cms.Core.Models;
using Umbraco.Cms.Core.Web;
using Umbraco.Cms.Web.Common.Controllers;

namespace NestingContently.TestSite.Controllers;

public class TestPageController : RenderController
{
    public TestPageController(
        ILogger<RenderController> logger,
        ICompositeViewEngine compositeViewEngine,
        IUmbracoContextAccessor umbracoContextAccessor)
        : base(logger, compositeViewEngine, umbracoContextAccessor)
    {
    }

    [HttpGet]
    public override IActionResult Index()
    {
        return View("~/Views/TestPage.cshtml", new ContentModel(CurrentPage!));
    }
}
