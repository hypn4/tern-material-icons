-- Not the manifest's `styles`: those stop at 256 KiB, and a remote host's reach your
-- windows without their images, which would leave the rows without icons.
tern.css("icons", tern.fs.read("icons.css"))
