#!/bin/sh
# Run before each push: stamps style.css and main.js links with a content hash so phones never use an old cached copy.
v=$(cat assets/main.js assets/style.css | sha1sum | cut -c1-8)
sed -i -E "s#assets/style\.css(\?v=[a-z0-9]+)?\"#assets/style.css?v=$v\"#; s#assets/main\.js(\?v=[a-z0-9]+)?\"#assets/main.js?v=$v\"#" index.html
echo "version $v"
