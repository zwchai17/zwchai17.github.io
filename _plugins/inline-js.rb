require 'terser'

module Jekyll
  module InlineJS
    def minify_inline_js(source)
      ::Terser.new(output: { ascii_only: false }, compress: { passes: 3 }).compile(source)
    end
  end
end

Liquid::Template.register_filter(Jekyll::InlineJS)
