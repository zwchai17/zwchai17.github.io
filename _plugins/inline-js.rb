require 'terser'

module Jekyll
  module InlineJS
    def minify_inline_js(source)
      ::Terser.new(output: { ascii_only: true }, compress: { passes: 3 }).compile(source)
    end
  end
end

Liquid::Template.register_filter(Jekyll::InlineJS)

# The link processor decodes character references during rendering.
Jekyll::Hooks.register :pages, :post_render, priority: :low do |page|
  next unless page.url == '/magi/'

  page.output = page.output.gsub(/[^[:ascii:]]/) { |char| "&##{char.ord};" }
end
